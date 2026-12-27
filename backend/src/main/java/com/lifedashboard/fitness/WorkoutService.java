package com.lifedashboard.fitness;

import com.lifedashboard.body.BodyDayResponse;
import com.lifedashboard.body.BodyService;
import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.habit.HabitKeys;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.user.UserCalendars;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class WorkoutService {

    private static final long MAX_RANGE_DAYS = 400;

    private final WorkoutRepository repository;
    private final WorkoutPlanRepository plans;
    private final HabitService habits;
    private final UserCalendars calendars;
    private final BodyService body;
    private final StretchClasses stretchClasses;

    WorkoutService(WorkoutRepository repository, WorkoutPlanRepository plans, HabitService habits,
            UserCalendars calendars, BodyService body, StretchClasses stretchClasses) {
        this.repository = repository;
        this.plans = plans;
        this.habits = habits;
        this.calendars = calendars;
        this.body = body;
        this.stretchClasses = stretchClasses;
    }

    /** The latest first. */
    public List<WorkoutResponse> range(UUID userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > MAX_RANGE_DAYS) {
            throw ApiException.badRequest("date.range.invalid", "Invalid date range");
        }
        return repository.findByUserIdAndDateBetweenOrderByDateDescCreatedAtDesc(userId, from, to).stream()
                .map(WorkoutResponse::of).toList();
    }

    @Transactional
    WorkoutResponse create(UUID userId, WorkoutRequest request) {
        return write(userId, new Workout(userId), request);
    }

    @Transactional
    WorkoutResponse save(UUID userId, UUID id, WorkoutRequest request) {
        Workout workout = find(userId, id);
        LocalDate oldDate = workout.getDate();
        WorkoutResponse saved = write(userId, workout, request);
        tickHabits(userId, oldDate);
        return saved;
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        Workout workout = find(userId, id);
        repository.delete(workout);
        tickHabits(userId, workout.getDate());
    }

    List<ExerciseProgressResponse> progress(UUID userId) {
        Map<String, String> names = new LinkedHashMap<>();
        Map<String, List<ExerciseProgressResponse.Point>> points = new HashMap<>();
        for (Workout workout : repository.findByUserIdOrderByDateAscCreatedAtAsc(userId)) {
            for (WorkoutExercise exercise : workout.getExercises()) {
                String key = exercise.name().strip().toLowerCase();
                names.put(key, exercise.name().strip());
                List<ExerciseProgressResponse.Point> days = points.computeIfAbsent(key, k -> new ArrayList<>());
                ExerciseProgressResponse.Point point = pointOf(workout.getDate(), exercise);
                if (!days.isEmpty() && days.getLast().date().equals(point.date())) {
                    point = sameDay(days.removeLast(), point);
                }
                days.add(point);
            }
        }
        return names.entrySet().stream()
                .map(e -> new ExerciseProgressResponse(e.getValue(), points.get(e.getKey())))
                .sorted(Comparator.comparing(ExerciseProgressResponse::name, String.CASE_INSENSITIVE_ORDER)).toList();
    }

    private static ExerciseProgressResponse.Point pointOf(LocalDate date, WorkoutExercise exercise) {
        BigDecimal volume = exercise.weightKg() == null ? BigDecimal.ZERO
                : exercise.weightKg().multiply(BigDecimal.valueOf((long) exercise.sets() * exercise.reps()));
        return new ExerciseProgressResponse.Point(date, exercise.sets(), exercise.reps(), exercise.weightKg(), volume);
    }

    /** Keeps the heavier of the two and adds up the volume. */
    private static ExerciseProgressResponse.Point sameDay(ExerciseProgressResponse.Point a,
            ExerciseProgressResponse.Point b) {
        boolean first = b.maxWeightKg() == null
                || a.maxWeightKg() != null && a.maxWeightKg().compareTo(b.maxWeightKg()) >= 0;
        ExerciseProgressResponse.Point best = first ? a : b;
        return new ExerciseProgressResponse.Point(a.date(), best.sets(), best.reps(), best.maxWeightKg(),
                a.volume().add(b.volume()));
    }

    private WorkoutResponse write(UUID userId, Workout workout, WorkoutRequest request) {
        if (request.date().isAfter(calendars.of(userId).today())) {
            throw ApiException.badRequest("date.future.notAllowed", "The date is in the future");
        }
        if (request.planId() != null && !plans.existsByIdAndUserId(request.planId(), userId)) {
            throw ApiException.notFound();
        }
        workout.write(request);
        Workout saved = repository.save(workout);
        tickHabits(userId, saved.getDate());
        return WorkoutResponse.of(saved);
    }

    private void tickHabits(UUID userId, LocalDate date) {
        habits.markAutomatically(userId, HabitKeys.WORKOUT, date, repository.existsByUserIdAndDate(userId, date));
        habits.markAutomatically(userId, HabitKeys.STRETCH, date, stretchClasses.attended(userId, date)
                || body.find(userId, date).map(BodyDayResponse::stretchMinutes).orElse(0) > 0);
    }

    private Workout find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
