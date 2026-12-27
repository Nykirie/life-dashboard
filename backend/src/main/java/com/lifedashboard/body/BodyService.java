package com.lifedashboard.body;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.fitness.StretchClasses;
import com.lifedashboard.habit.HabitKeys;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.user.UserCalendars;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BodyService {

    /** From here on the matching starter habit is ticked by itself (BR-BODY-1). */
    static final int WATER_GOAL_ML = 2000;
    static final BigDecimal SLEEP_GOAL_HOURS = BigDecimal.valueOf(8);

    private static final long MAX_RANGE_DAYS = 400;

    private final BodyRepository repository;
    private final HabitService habits;
    private final UserCalendars calendars;
    private final StretchClasses stretchClasses;

    BodyService(BodyRepository repository, HabitService habits, UserCalendars calendars,
            StretchClasses stretchClasses) {
        this.repository = repository;
        this.habits = habits;
        this.calendars = calendars;
        this.stretchClasses = stretchClasses;
    }

    /** Only the days with something written. */
    public List<BodyDayResponse> range(UUID userId, LocalDate from, LocalDate to) {
        if (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > MAX_RANGE_DAYS) {
            throw ApiException.badRequest("date.range.invalid", "Invalid date range");
        }
        return repository.findByUserIdAndDateBetweenOrderByDate(userId, from, to).stream()
                .map(BodyDayResponse::of).toList();
    }

    public Optional<BodyDayResponse> find(UUID userId, LocalDate date) {
        return repository.findByUserIdAndDate(userId, date).map(BodyDayResponse::of);
    }

    @Transactional
    BodyDayResponse save(UUID userId, LocalDate date, SaveBodyDayRequest request) {
        calendars.requireEditable(userId, date);
        BodyDay day = repository.findByUserIdAndDate(userId, date).orElseGet(() -> new BodyDay(userId, date));
        day.write(request.waterMl(), request.sleepHours(), request.stretchMinutes());
        habits.markAutomatically(userId, HabitKeys.WATER, date, request.waterMl() >= WATER_GOAL_ML);
        habits.markAutomatically(userId, HabitKeys.SLEEP, date,
                request.sleepHours() != null && request.sleepHours().compareTo(SLEEP_GOAL_HOURS) >= 0);
        habits.markAutomatically(userId, HabitKeys.STRETCH, date,
                request.stretchMinutes() > 0 || stretchClasses.attended(userId, date));
        return BodyDayResponse.of(repository.save(day));
    }
}
