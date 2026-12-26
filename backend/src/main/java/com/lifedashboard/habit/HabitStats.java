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

    /**
     * BR-HAB-6: whole percent of the plan done in the period, cut to the days the habit was active, or
     * {@code null} when nothing was planned. Weekly habits count every week the period touches in full.
     */
    Integer rate(LocalDate from, LocalDate to) {
        LocalDate start = from.isBefore(startDate) ? startDate : from;
        LocalDate end = to.isAfter(lastDay) ? lastDay : to;
        if (start.isAfter(end)) {
            return null;
        }
        if (frequency == HabitFrequency.DAILY) {
            return percent(done.subSet(start, true, end, true).size(), ChronoUnit.DAYS.between(start, end) + 1);
        }
        LocalDate firstWeek = weekStart.startOfWeek(start);
        LocalDate lastWeek = weekStart.startOfWeek(end);
        long weeks = ChronoUnit.WEEKS.between(firstWeek, lastWeek) + 1;
        long reached = doneByWeek.subMap(firstWeek, true, lastWeek, true).values().stream()
                .mapToLong(count -> Math.min(count, weeklyTarget)).sum();
        return percent(reached, weeklyTarget * weeks);
    }

    private boolean isComplete(LocalDate unit) {
        return frequency == HabitFrequency.DAILY
                ? done.contains(unit)
                : doneByWeek.getOrDefault(unit, 0) >= weeklyTarget;
    }

    private LocalDate previous(LocalDate unit) {
        return frequency == HabitFrequency.DAILY ? unit.minusDays(1) : unit.minusWeeks(1);
    }

    private static int percent(long part, long whole) {
        return (int) Math.round(100.0 * part / whole);
    }
}
