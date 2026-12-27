package com.lifedashboard.habit;


import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendar;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class HabitService {

    private static final int HEATMAP_DAYS = 365;
    private static final int MONTHS_IN_CHART = 12;

    private final HabitRepository repository;
    private final HabitLogs logs;
    private final HabitDefaults defaults;
    private final UserCalendars calendars;

    HabitService(HabitRepository repository, HabitLogs logs, HabitDefaults defaults, UserCalendars calendars) {
        this.repository = repository;
        this.logs = logs;
        this.defaults = defaults;
        this.calendars = calendars;
    }

    List<HabitResponse> list(UUID userId, boolean includeArchived) {
        List<Habit> habits = includeArchived
                ? repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId)
                : repository.findByUserIdAndArchivedAtIsNullOrderBySortOrderAscCreatedAtAsc(userId);
        return habits.stream().map(HabitResponse::of).toList();
    }

    @Transactional
    HabitResponse create(UUID userId, CreateHabitRequest request) {
        LocalDate start = request.startDate() != null ? request.startDate() : calendars.of(userId).today();
        Habit habit = new Habit(userId, request.name().strip(), request.icon().strip(), request.color(), start,
                nextOrder(userId));
        habit.setFrequency(request.frequency(), checkedTarget(request.frequency(), request.weeklyTarget()));
        return HabitResponse.of(repository.save(habit));
    }

    /** Gives an account without any habit the starter set; does nothing if it already has some. */
    @Transactional
    List<HabitResponse> createStarters(UUID userId) {
        if (!repository.existsByUserId(userId)) {
            defaults.createFor(userId, calendars.of(userId).today());
        }
        return list(userId, false);
    }

    @Transactional
    HabitResponse update(UUID userId, UUID id, UpdateHabitRequest request) {
        Habit habit = find(userId, id);
        if (request.name() != null) {
            habit.setName(request.name().strip());
        }
        if (request.icon() != null) {
            habit.setIcon(request.icon().strip());
        }
        if (request.color() != null) {
            habit.setColor(request.color());
        }
        if (request.startDate() != null) {
            habit.setStartDate(request.startDate());
        }
        if (request.frequency() != null || request.weeklyTarget() != null) {
            HabitFrequency frequency = request.frequency() != null ? request.frequency() : habit.getFrequency();
            Integer target = request.weeklyTarget() != null ? request.weeklyTarget() : habit.getWeeklyTarget();
            habit.setFrequency(frequency, checkedTarget(frequency, target));
        }
        return HabitResponse.of(habit);
    }

    @Transactional
    HabitResponse archive(UUID userId, UUID id) {
        Habit habit = find(userId, id);
        if (!habit.isArchived()) {
            habit.setArchivedAt(calendars.of(userId).today());
        }
        return HabitResponse.of(habit);
    }

    /** A restored habit goes to the end of the list, because the active ones may have been reordered. */
    @Transactional
    HabitResponse restore(UUID userId, UUID id) {
        Habit habit = find(userId, id);
        if (habit.isArchived()) {
            habit.setSortOrder(nextOrder(userId));
            habit.setArchivedAt(null);
        }
        return HabitResponse.of(habit);
    }

    /** BR-HAB-8: the history goes with the habit (ON DELETE CASCADE). */
    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    @Transactional
    void reorder(UUID userId, List<UUID> ids) {
        Map<UUID, Habit> active = new HashMap<>();
        repository.findByUserIdAndArchivedAtIsNullOrderBySortOrderAscCreatedAtAsc(userId)
                .forEach(h -> active.put(h.getId(), h));
        if (new HashSet<>(ids).size() != ids.size() || !active.keySet().containsAll(ids)) {
            throw ApiException.notFound();
        }
        if (ids.size() != active.size()) {
            throw ApiException.badRequest("habit.order.incomplete", "The order must list every active habit");
        }
        for (int i = 0; i < ids.size(); i++) {
            active.get(ids.get(i)).setSortOrder(i);
        }
    }

    /** BR-HAB-2, BR-GEN-5. */
    @Transactional
    void markDone(UUID userId, UUID id, LocalDate date) {
        Habit habit = findActive(userId, id);
        calendars.requireEditable(userId, date);
        if (date.isBefore(habit.getStartDate())) {
            throw ApiException.badRequest("habit.log.beforeStart", "The date is before the habit started");
        }
        logs.add(userId, id, date, false);
    }

    @Transactional
    void unmarkDone(UUID userId, UUID id, LocalDate date) {
        findActive(userId, id);
        calendars.requireEditable(userId, date);
        logs.remove(id, date);
    }

    /**
     * BR-HAB-10: another module knows whether the starter habit was done. A tick made by hand is never taken away,
     * and a locked past day stays as it is (BR-GEN-6).
     */
    @Transactional
    public void markAutomatically(UUID userId, String systemKey, LocalDate date, boolean done) {
        if (calendars.isLockedPast(userId, date)) {
            return;
        }
        for (Habit habit : openHabits(userId, systemKey, date)) {
            if (done) {
                logs.add(userId, habit.getId(), date, true);
            } else {
                logs.removeAutomatic(habit.getId(), date);
            }
        }
    }

    /** The same as ticking the starter habit by hand; does nothing when it is archived or had not started. */
    @Transactional
    public void setDoneByKey(UUID userId, String systemKey, LocalDate date, boolean done) {
        for (Habit habit : openHabits(userId, systemKey, date)) {
            if (done) {
                logs.add(userId, habit.getId(), date, false);
            } else {
                logs.remove(habit.getId(), date);
            }
        }
    }

    public Map<String, Set<LocalDate>> doneDaysByKey(UUID userId) {
        Map<UUID, Set<LocalDate>> doneDays = logs.doneDaysOf(userId);
        Map<String, Set<LocalDate>> byKey = new HashMap<>();
        for (Habit habit : repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId)) {
            if (habit.getSystemKey() != null) {
                byKey.computeIfAbsent(habit.getSystemKey(), key -> new HashSet<>())
                        .addAll(doneDays.getOrDefault(habit.getId(), Set.of()));
            }
        }
        return byKey;
    }

    /** How much of the plan was done in the period, for every habit that was active in it. */
    public List<HabitRateResponse> rates(UUID userId, LocalDate first, LocalDate last) {
        UserCalendar calendar = calendars.of(userId);
        Map<UUID, Set<LocalDate>> doneDays = logs.doneDaysOf(userId);
        return repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId).stream()
                .filter(habit -> overlaps(habit, first, last))
                .map(habit -> HabitRateResponse.of(habit,
                        statsOf(habit, doneDays, calendar).share(first, last)))
                .toList();
    }

    private List<Habit> openHabits(UUID userId, String systemKey, LocalDate date) {
        return repository.findByUserIdAndSystemKeyAndArchivedAtIsNull(userId, systemKey).stream()
                .filter(habit -> habit.isActiveOn(date)).toList();
    }

    /** The active habits as of one day, for the home screen. */
    public List<HabitTodayResponse> forDay(UUID userId, LocalDate date) {
        UserCalendar asOf = new UserCalendar(date, calendars.of(userId).weekStart());
        Map<UUID, Set<LocalDate>> doneDays = logs.doneDaysOf(userId);
        return repository.findByUserIdAndArchivedAtIsNullOrderBySortOrderAscCreatedAtAsc(userId).stream()
                .filter(habit -> habit.isActiveOn(date))
                .map(habit -> {
                    HabitStats stats = statsOf(habit, doneDays, asOf);
                    Integer weekCount = habit.getFrequency() == HabitFrequency.WEEKLY_TARGET
                            ? stats.doneInWeekOf(date) : null;
                    return new HabitTodayResponse(HabitResponse.of(habit), stats.doneDays().contains(date),
                            stats.currentStreak(), weekCount);
                })
                .toList();
    }

    public HabitMonthResponse month(UUID userId, YearMonth month) {
        UserCalendar calendar = calendars.of(userId);
        LocalDate first = month.atDay(1);
        LocalDate last = month.atEndOfMonth();
        Map<UUID, Set<LocalDate>> doneDays = logs.doneDaysOf(userId);
        Map<Habit, HabitStats> stats = new LinkedHashMap<>();
        repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId).stream()
                .filter(habit -> overlaps(habit, first, last))
                .forEach(habit -> stats.put(habit, statsOf(habit, doneDays, calendar)));

        List<HabitMonthResponse.Row> rows = new ArrayList<>();
        stats.forEach((habit, s) -> {
            HabitStats.Share share = s.share(first, last);
            rows.add(new HabitMonthResponse.Row(HabitResponse.of(habit),
                    List.copyOf(s.doneDays().subSet(first, true, last, true)), s.currentStreak(), s.longestStreak(),
                    share.done(), share.planned(), share.percent()));
        });

        List<HabitMonthResponse.Week> weeks = new ArrayList<>();
        for (LocalDate week = calendar.weekStart().startOfWeek(first); !week.isAfter(last); week = week.plusWeeks(1)) {
            LocalDate start = week.isBefore(first) ? first : week;
            LocalDate end = week.plusDays(6).isAfter(last) ? last : week.plusDays(6);
            Map<UUID, Integer> rates = new HashMap<>();
            stats.forEach((habit, s) -> rates.put(habit.getId(), s.rate(start, end)));
            weeks.add(new HabitMonthResponse.Week(start, end, rates));
        }
        return new HabitMonthResponse(month.toString(), rows, weeks,
                average(rows.stream().map(HabitMonthResponse.Row::monthRate)));
    }

    /** Every day of the year up to today; future days are left out. */
    HabitYearResponse year(UUID userId, int year) {
        LocalDate today = calendars.of(userId).today();
        List<Habit> habits = repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId);
        Map<UUID, Set<LocalDate>> doneDays = logs.doneDaysOf(userId);
        LocalDate last = LocalDate.of(year, 12, 31).isAfter(today) ? today : LocalDate.of(year, 12, 31);

        List<HabitYearResponse.Day> days = new ArrayList<>();
        int total = 0;
        int perfect = 0;
        int active = 0;
        for (LocalDate day = LocalDate.of(year, 1, 1); !day.isAfter(last); day = day.plusDays(1)) {
            int done = 0;
            int planned = 0;
            for (Habit habit : habits) {
                if (!habit.isActiveOn(day)) {
                    continue;
                }
                boolean isDone = doneDays.getOrDefault(habit.getId(), Set.of()).contains(day);
                done += isDone ? 1 : 0;
                planned += isDone || habit.getFrequency() == HabitFrequency.DAILY ? 1 : 0;
            }
            days.add(new HabitYearResponse.Day(day, done, planned));
            total += done;
            active += done > 0 ? 1 : 0;
            perfect += done > 0 && done == planned ? 1 : 0;
        }
        return new HabitYearResponse(year, days, total, perfect, active);
    }

    HabitStatsResponse stats(UUID userId, UUID id) {
        Habit habit = find(userId, id);
        UserCalendar calendar = calendars.of(userId);
        LocalDate today = calendar.today();
        HabitStats stats = new HabitStats(habit, logs.doneDaysOfHabit(id), calendar);

        YearMonth current = YearMonth.from(today);
        List<HabitStatsResponse.MonthRate> months = new ArrayList<>();
        for (int i = MONTHS_IN_CHART - 1; i >= 0; i--) {
            YearMonth month = current.minusMonths(i);
            months.add(new HabitStatsResponse.MonthRate(month.toString(),
                    stats.rate(month.atDay(1), month.atEndOfMonth())));
        }
        List<HabitStatsResponse.Day> heatmap = today.minusDays(HEATMAP_DAYS - 1L).datesUntil(today.plusDays(1))
                .map(day -> new HabitStatsResponse.Day(day, stats.doneDays().contains(day)))
                .toList();
        return new HabitStatsResponse(HabitResponse.of(habit), stats.currentStreak(), stats.longestStreak(),
                stats.rateSinceStart(today.minusDays(6), today), stats.rateSinceStart(today.minusDays(29), today),
                stats.rateSinceStart(today.minusDays(364), today), months, heatmap);
    }

    private static HabitStats statsOf(Habit habit, Map<UUID, Set<LocalDate>> doneDays, UserCalendar calendar) {
        return new HabitStats(habit, doneDays.getOrDefault(habit.getId(), Set.of()), calendar);
    }

    private static boolean overlaps(Habit habit, LocalDate first, LocalDate last) {
        return !habit.getStartDate().isAfter(last)
                && (habit.getArchivedAt() == null || !habit.getArchivedAt().isBefore(first));
    }

    private static Integer average(Stream<Integer> rates) {
        var average = rates.filter(Objects::nonNull).mapToInt(Integer::intValue).average();
        return average.isPresent() ? (int) Math.round(average.getAsDouble()) : null;
    }

    private int nextOrder(UUID userId) {
        return repository.findByUserIdOrderBySortOrderAscCreatedAtAsc(userId).stream()
                .mapToInt(Habit::getSortOrder).max().orElse(-1) + 1;
    }

    private Habit find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }

    private Habit findActive(UUID userId, UUID id) {
        Habit habit = find(userId, id);
        if (habit.isArchived()) {
            throw new ApiException(HttpStatus.CONFLICT, "habit.archived", "An archived habit cannot be changed");
        }
        return habit;
    }

    private static Integer checkedTarget(HabitFrequency frequency, Integer target) {
        if (frequency == HabitFrequency.WEEKLY_TARGET && target == null) {
            throw ApiException.badRequest("habit.weeklyTarget.required", "A weekly habit needs a weekly target");
        }
        return target;
    }
}
