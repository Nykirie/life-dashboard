package com.lifedashboard.user;

import com.lifedashboard.category.CategoryDefaults;
import com.lifedashboard.habit.HabitDefaults;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/**
 * Creates the data every new user starts with (SPEC 4.4). Called inside the user-creation transaction.
 * Creates the settings row and the starter categories and habits.
 */
@Service
class UserOnboardingService {

    private final JdbcClient jdbc;
    private final Clock clock;
    private final CategoryDefaults categoryDefaults;
    private final HabitDefaults habitDefaults;
    private final UserCalendars calendars;

    UserOnboardingService(JdbcClient jdbc, Clock clock, CategoryDefaults categoryDefaults,
            HabitDefaults habitDefaults, UserCalendars calendars) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.categoryDefaults = categoryDefaults;
        this.habitDefaults = habitDefaults;
        this.calendars = calendars;
    }

    void onboard(UUID userId) {
        Instant now = Instant.now(clock);
        jdbc.sql("INSERT INTO user_settings (user_id, created_at, updated_at) VALUES (:id, :now, :now)")
                .param("id", userId)
                .param("now", java.sql.Timestamp.from(now))
                .update();
        categoryDefaults.createFor(userId);
        habitDefaults.createFor(userId, calendars.of(userId).today());
    }
}
