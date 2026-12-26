package com.lifedashboard.reflection;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.goal.GoalService;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.mood.MoodResponse;
import com.lifedashboard.mood.MoodService;
import com.lifedashboard.task.TaskService;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class ReflectionService {

    private final ReflectionRepository repository;
    private final HabitService habits;
    private final TaskService tasks;
    private final GoalService goals;
    private final MoodService moods;
    private final UserCalendars calendars;

    ReflectionService(ReflectionRepository repository, HabitService habits, TaskService tasks, GoalService goals,
            MoodService moods, UserCalendars calendars) {
        this.repository = repository;
        this.habits = habits;
        this.tasks = tasks;
        this.goals = goals;
        this.moods = moods;
        this.calendars = calendars;
    }

    List<ReflectionListItem> list(UUID userId) {
        return repository.findByUserIdOrderByMonthDesc(userId).stream().map(ReflectionListItem::of).toList();
    }

    ReflectionResponse get(UUID userId, YearMonth month) {
        ReflectionText text = repository.findByUserIdAndMonth(userId, month.atDay(1))
                .map(ReflectionText::of).orElse(ReflectionText.EMPTY);
        return new ReflectionResponse(month.toString(), text, summary(userId, month));
    }

    /** BR-REF-1: created on the first save, for this month or an earlier one. Three blank texts remove it. */
    @Transactional
    void save(UUID userId, YearMonth month, ReflectionText text) {
        if (month.isAfter(YearMonth.from(calendars.of(userId).today()))) {
            throw ApiException.badRequest("reflection.month.future", "The month has not started yet");
        }
        var existing = repository.findByUserIdAndMonth(userId, month.atDay(1));
        if (text.allBlank()) {
            existing.ifPresent(repository::delete);
            return;
        }
        MonthlyReflection entity = existing.orElseGet(() -> new MonthlyReflection(userId, month));
        entity.write(text.highlights(), text.challenges(), text.reflection());
        repository.save(entity);
    }

    /** Habit rates are the ones on the habits page (AC-REF-1). */
    private ReflectionResponse.Summary summary(UUID userId, YearMonth month) {
        LocalDate first = month.atDay(1);
        LocalDate last = month.atEndOfMonth();
        List<ReflectionResponse.HabitRate> rates = habits.month(userId, month).habits().stream()
                .map(row -> new ReflectionResponse.HabitRate(row.habit(), row.monthRate())).toList();
        List<MoodResponse> days = moods.range(userId, first, last);
        return new ReflectionResponse.Summary(rates, tasks.countCompleted(userId, first, last),
                goals.completedBetween(userId, first, last), average(days, MoodResponse::mood),
                average(days, MoodResponse::energy));
    }

    /** Rounded to one decimal. */
    private static Double average(List<MoodResponse> days, Function<MoodResponse, Integer> rating) {
        var average = days.stream().map(rating).filter(Objects::nonNull).mapToInt(Integer::intValue).average();
        return average.isPresent() ? Math.round(average.getAsDouble() * 10) / 10.0 : null;
    }
}
