package com.lifedashboard.habit;


import com.lifedashboard.user.UserCalendar;
import com.lifedashboard.user.WeekStart;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.NavigableSet;
import java.util.TreeMap;
import java.util.TreeSet;

/** Pure streak and percentage rules for one habit (BR-HAB-1 to BR-HAB-6, BR-HAB-11). */
final class HabitStats {

    private final HabitFrequency frequency;
    private final int weeklyTarget;
    private final LocalDate startDate;
    /** Today, or the day the habit was archived if that came first. */
    private final LocalDate lastDay;
    /** {@code null} while the habit is active. */
    private final LocalDate archivedAt;
    private final WeekStart weekStart;
    private final NavigableSet<LocalDate> done;
    /** Done days per week, keyed by the first day of the week. */
    private final TreeMap<LocalDate, Integer> doneByWeek = new TreeMap<>();

    HabitStats(Habit habit, Collection<LocalDate> doneDays, UserCalendar calendar) {
        this.frequency = habit.getFrequency();
        this.weeklyTarget = habit.getWeeklyTarget() == null ? 0 : habit.getWeeklyTarget();
        this.startDate = habit.getStartDate();
        this.lastDay = habit.getArchivedAt() != null && habit.getArchivedAt().isBefore(calendar.today())
                ? habit.getArchivedAt() : calendar.today();
        this.archivedAt = habit.getArchivedAt();
        this.weekStart = calendar.weekStart();
        this.done = new TreeSet<>();
        for (LocalDate day : doneDays) {
            if (!day.isBefore(startDate) && !day.isAfter(lastDay)) {
                done.add(day);
                doneByWeek.merge(weekStart.startOfWeek(day), 1, Integer::sum);
            }
        }
    }

    NavigableSet<LocalDate> doneDays() {
        return done;
    }

    int doneInWeekOf(LocalDate date) {
        return doneByWeek.getOrDefault(weekStart.startOfWeek(date), 0);
    }

    /**
     * An unfinished last day or week does not break the streak (BR-HAB-3, BR-HAB-4). In a daily habit neither does
     * a single missed day, once a week (BR-HAB-11); it adds nothing to the number.
     */
    int currentStreak() {
        boolean daily = frequency == HabitFrequency.DAILY;
        LocalDate unit = daily ? lastDay : weekStart.startOfWeek(lastDay);
        if (!isComplete(unit)) {
            unit = previous(unit);
        }
        int streak = 0;
        LocalDate forgivenWeek = null;
        while (true) {
            if (isComplete(unit)) {
                streak++;
            } else if (daily && isComplete(previous(unit)) && !weekStart.startOfWeek(unit).equals(forgivenWeek)) {
                forgivenWeek = weekStart.startOfWeek(unit);
            } else {
                return streak;
            }
            unit = previous(unit);
        }
    }

    int longestStreak() {
        return frequency == HabitFrequency.DAILY ? longestDailyStreak() : longestWeeklyStreak();
    }

    /** When a week has two missed days, the run goes on from the day after the first of them. */
    private int longestDailyStreak() {
        int longest = 0;
        int run = 0;
        int sinceForgiven = 0;
        LocalDate forgivenWeek = null;
        LocalDate last = null;
        for (LocalDate day : done) {
            long gap = last == null ? Long.MAX_VALUE : ChronoUnit.DAYS.between(last, day);
            if (gap == 1) {
                run++;
                sinceForgiven++;
            } else if (gap == 2) {
                LocalDate week = weekStart.startOfWeek(last.plusDays(1));
                run = (week.equals(forgivenWeek) ? sinceForgiven : run) + 1;
                sinceForgiven = 1;
                forgivenWeek = week;
            } else {
                run = 1;
                sinceForgiven = 1;
                forgivenWeek = null;
            }
            longest = Math.max(longest, run);
            last = day;
        }
        return longest;
    }

    private int longestWeeklyStreak() {
        int longest = 0;
        int run = 0;
        LocalDate last = null;
        for (LocalDate week : doneByWeek.navigableKeySet()) {
            if (!isComplete(week)) {
                continue;
            }
            run = previous(week).equals(last) ? run + 1 : 1;
            longest = Math.max(longest, run);
            last = week;
        }
        return longest;
    }

    /** Done out of planned; {@code planned} is 0 when there was nothing to do. */
    record Share(int done, int planned) {

        private static final Share NONE = new Share(0, 0);

        Integer percent() {
            return planned == 0 ? null : (int) Math.round(100.0 * done / planned);
        }
    }

    /**
     * BR-HAB-6: how much of a calendar week or month is done. All its days count, also those before the habit
     * began and those still to come, so a month always has the same length; only archiving ends it earlier. A
     * period that is over before the habit began, or has not started, has no plan. Weekly habits count every week
     * the period touches in full.
     */
    Share share(LocalDate from, LocalDate to) {
        return to.isBefore(startDate) ? Share.NONE : shareOf(from, to);
    }

    /** The same for a number of last days, which starts with the habit when that is later. */
    Integer rateSinceStart(LocalDate from, LocalDate to) {
        return shareOf(from.isBefore(startDate) ? startDate : from, to).percent();
    }

    private Share shareOf(LocalDate start, LocalDate to) {
        LocalDate end = archivedAt != null && archivedAt.isBefore(to) ? archivedAt : to;
        if (start.isAfter(end) || start.isAfter(lastDay)) {
            return Share.NONE;
        }
        if (frequency == HabitFrequency.DAILY) {
            return new Share(done.subSet(start, true, end, true).size(),
                    (int) ChronoUnit.DAYS.between(start, end) + 1);
        }
        LocalDate firstWeek = weekStart.startOfWeek(start);
        LocalDate lastWeek = weekStart.startOfWeek(end);
        int weeks = (int) ChronoUnit.WEEKS.between(firstWeek, lastWeek) + 1;
        int reached = doneByWeek.subMap(firstWeek, true, lastWeek, true).values().stream()
                .mapToInt(count -> Math.min(count, weeklyTarget)).sum();
        return new Share(reached, weeklyTarget * weeks);
    }

    /** Whole percent, or {@code null} when nothing was planned. */
    Integer rate(LocalDate from, LocalDate to) {
        return share(from, to).percent();
    }

    private boolean isComplete(LocalDate unit) {
        return frequency == HabitFrequency.DAILY
                ? done.contains(unit)
                : doneByWeek.getOrDefault(unit, 0) >= weeklyTarget;
    }

    private LocalDate previous(LocalDate unit) {
        return frequency == HabitFrequency.DAILY ? unit.minusDays(1) : unit.minusWeeks(1);
    }
}
