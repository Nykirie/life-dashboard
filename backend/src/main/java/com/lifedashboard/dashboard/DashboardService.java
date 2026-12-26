package com.lifedashboard.dashboard;


import com.lifedashboard.body.BodyService;
import com.lifedashboard.category.CategoryKind;
import com.lifedashboard.category.CategoryResponse;
import com.lifedashboard.category.CategoryService;
import com.lifedashboard.challenge.ChallengeService;
import com.lifedashboard.challenge.ChallengeStatus;
import com.lifedashboard.finance.FinanceService;
import com.lifedashboard.fitness.WorkoutService;
import com.lifedashboard.habit.HabitFrequency;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.habit.HabitTodayResponse;
import com.lifedashboard.mood.MoodService;
import com.lifedashboard.task.Horizon;
import com.lifedashboard.task.TaskResponse;
import com.lifedashboard.task.TaskService;
import com.lifedashboard.thought.ThoughtResponse;
import com.lifedashboard.thought.ThoughtService;
import com.lifedashboard.user.UserCalendar;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Composes the home screen from the modules, so the client needs a single request (SPEC 3.2). */
@Service
@Transactional(readOnly = true)
class DashboardService {

    private static final String NO_CATEGORY_COLOR = "#B0A99F";

    private final TaskService tasks;
    private final HabitService habits;
    private final ThoughtService thoughts;
    private final MoodService moods;
    private final BodyService body;
    private final WorkoutService workouts;
    private final ChallengeService challenges;
    private final FinanceService finance;
    private final CategoryService categories;
    private final UserCalendars calendars;

    DashboardService(TaskService tasks, HabitService habits, ThoughtService thoughts, MoodService moods,
            BodyService body, WorkoutService workouts, ChallengeService challenges, FinanceService finance,
            CategoryService categories, UserCalendars calendars) {
        this.tasks = tasks;
        this.habits = habits;
        this.thoughts = thoughts;
        this.moods = moods;
        this.body = body;
        this.workouts = workouts;
        this.challenges = challenges;
        this.finance = finance;
        this.categories = categories;
        this.calendars = calendars;
    }

    DashboardResponse get(UUID userId, LocalDate requestedDate) {
        UserCalendar calendar = calendars.of(userId);
        LocalDate date = requestedDate != null ? requestedDate : calendar.today();
        LocalDate week = calendar.weekStart().startOfWeek(date);
        LocalDate month = date.withDayOfMonth(1);
        LocalDate from = week.isBefore(month) ? week : month;
        List<TaskResponse> planned = tasks.range(userId, from, month.plusMonths(1).minusDays(1), null, null, null);
        List<HabitTodayResponse> todaysHabits = habits.forDay(userId, date);

        return new DashboardResponse(date,
                tasks.overdue(userId, date),
                plannedFor(planned, Horizon.DAY, date),
                plannedFor(planned, Horizon.WEEK, week),
                plannedFor(planned, Horizon.MONTH, month),
                todaysHabits,
                progressOf(todaysHabits),
                thoughts.find(userId, date).map(ThoughtResponse::text).orElse(null),
                moods.find(userId, date).orElse(null),
                body.find(userId, date).orElse(null),
                !workouts.range(userId, date, date).isEmpty(),
                challenges.list(userId).stream().filter(c -> c.status() == ChallengeStatus.ACTIVE).toList(),
                finance.today(userId),
                monthDots(userId, planned, month));
    }

    private static List<TaskResponse> plannedFor(List<TaskResponse> tasks, Horizon horizon, LocalDate date) {
        return tasks.stream().filter(t -> t.horizon() == horizon && t.plannedDate().equals(date)).toList();
    }

    private static DashboardResponse.HabitProgress progressOf(List<HabitTodayResponse> habits) {
        List<HabitTodayResponse> daily = habits.stream()
                .filter(h -> h.habit().frequency() == HabitFrequency.DAILY).toList();
        return new DashboardResponse.HabitProgress(daily.stream().filter(HabitTodayResponse::done).count(),
                daily.size());
    }

    private List<DashboardResponse.MonthDot> monthDots(UUID userId, List<TaskResponse> tasks, LocalDate month) {
        Map<UUID, String> colors = categories.list(userId, CategoryKind.TASK).stream()
                .collect(Collectors.toMap(CategoryResponse::id, CategoryResponse::color));
        Map<LocalDate, Set<String>> byDay = new TreeMap<>();
        tasks.stream()
                .filter(t -> t.horizon() == Horizon.DAY && !t.plannedDate().isBefore(month))
                .forEach(t -> byDay.computeIfAbsent(t.plannedDate(), day -> new LinkedHashSet<>())
                        .add(t.categoryId() == null ? NO_CATEGORY_COLOR
                                : colors.getOrDefault(t.categoryId(), NO_CATEGORY_COLOR)));
        return byDay.entrySet().stream()
                .map(e -> new DashboardResponse.MonthDot(e.getKey(), List.copyOf(e.getValue()))).toList();
    }
}
