package com.lifedashboard.user;

import com.lifedashboard.category.CategoryDefaults;
import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/**
 * Creates the data every new user starts with (SPEC 4.4). Called inside the user-creation transaction.
 * Creates the settings row and the starter categories; habits are added with their module.
 */
@Service
class UserOnboardingService {

    private final JdbcClient jdbc;
    private final Clock clock;
    private final CategoryDefaults categoryDefaults;

    UserOnboardingService(JdbcClient jdbc, Clock clock, CategoryDefaults categoryDefaults) {
        this.jdbc = jdbc;
        this.clock = clock;
        this.categoryDefaults = categoryDefaults;
    }

    void onboard(UUID userId) {
        Instant now = Instant.now(clock);
        jdbc.sql("INSERT INTO user_settings (user_id, created_at, updated_at) VALUES (:id, :now, :now)")
                .param("id", userId)
                .param("now", java.sql.Timestamp.from(now))
                .update();
        categoryDefaults.createFor(userId);
    }
}
