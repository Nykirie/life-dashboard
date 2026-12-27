package com.lifedashboard.review;

import com.lifedashboard.body.BodyDayResponse;
import com.lifedashboard.body.BodyService;
import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.finance.FinanceService;
import com.lifedashboard.finance.SpendingResponse;
import com.lifedashboard.fitness.WorkoutKind;
import com.lifedashboard.fitness.WorkoutResponse;
import com.lifedashboard.fitness.WorkoutService;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.mood.MoodResponse;
import com.lifedashboard.mood.MoodService;
import com.lifedashboard.task.TaskService;
import com.lifedashboard.user.UserCalendar;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class ReviewService {

    private final ReviewRepository repository;
    private final HabitService habits;
    private final TaskService tasks;
    private final MoodService moods;
    private final BodyService body;
    private final WorkoutService workouts;
    private final FinanceService finance;
    private final UserCalendars calendars;

    ReviewService(ReviewRepository repository, HabitService habits, TaskService tasks, MoodService moods,
            BodyService body, WorkoutService workouts, FinanceService finance, UserCalendars calendars) {
        this.repository = repository;
        this.habits = habits;
        this.tasks = tasks;
        this.moods = moods;
        this.body = body;
        this.workouts = workouts;
        this.finance = finance;
        this.calendars = calendars;
    }

    /** The week that contains the date. */
    ReviewResponse get(UUID userId, LocalDate date) {
        LocalDate start = calendars.of(userId).weekStart().startOfWeek(date);
        ReviewText text = repository.findByUserIdAndWeekStart(userId, start)
                .map(ReviewText::of).orElse(ReviewText.EMPTY);
        String previousFocus = repository.findByUserIdAndWeekStart(userId, start.minusWeeks(1))
                .map(WeeklyReview::getFocus).orElse("");
        return new ReviewResponse(start, text, previousFocus, summary(userId, start, start.plusDays(6)));
    }

    /** Created on the first save, for this week or an earlier one. Three blank texts remove it. */
    @Transactional
    void save(UUID userId, LocalDate date, ReviewText text) {
        UserCalendar calendar = calendars.of(userId);
        LocalDate start = calendar.weekStart().startOfWeek(date);
        if (start.isAfter(calendar.today())) {
            throw ApiException.badRequest("review.week.future", "The week has not started yet");
        }
        Optional<WeeklyReview> existing = repository.findByUserIdAndWeekStart(userId, start);
        if (text.allBlank()) {
            existing.ifPresent(repository::delete);
            return;
        }
        WeeklyReview review = existing.orElseGet(() -> new WeeklyReview(userId, start));
        review.write(text);
        repository.save(review);
    }

    private ReviewResponse.Summary summary(UUID userId, LocalDate first, LocalDate last) {
        List<MoodResponse> rated = moods.range(userId, first, last);
        List<BodyDayResponse> days = body.range(userId, first, last);
        List<WorkoutResponse> trained = workouts.range(userId, first, last);
        SpendingResponse spending = finance.spending(userId, first, last);
        return new ReviewResponse.Summary(habits.rates(userId, first, last),
                tasks.countCompleted(userId, first, last),
                average(rated.stream().map(MoodResponse::mood)), average(rated.stream().map(MoodResponse::energy)),
                trained.size(),
                days.stream().mapToInt(BodyDayResponse::stretchMinutes).sum() + stretchClassMinutes(trained),
                average(days.stream().map(BodyDayResponse::waterMl).filter(ml -> ml > 0).map(ml -> ml / 1000.0)),
                average(days.stream().map(BodyDayResponse::sleepHours)), spending.spent(), spending.noSpendDays());
    }

    private static int stretchClassMinutes(List<WorkoutResponse> workouts) {
        return workouts.stream().filter(w -> w.kind() == WorkoutKind.STRETCH && w.durationMinutes() != null)
                .mapToInt(WorkoutResponse::durationMinutes).sum();
    }

    /** Rounded to one decimal. */
    private static Double average(Stream<? extends Number> values) {
        var average = values.filter(Objects::nonNull).mapToDouble(Number::doubleValue).average();
        return average.isPresent() ? Math.round(average.getAsDouble() * 10) / 10.0 : null;
    }
}
