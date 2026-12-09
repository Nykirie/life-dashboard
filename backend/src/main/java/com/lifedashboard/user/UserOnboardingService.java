package com.lifedashboard.user;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/**
 * Creates the data every new user starts with (SPEC 4.4). Called inside the user-creation transaction.
 * Stage 1 only creates the settings row; categories and habits are added with their modules.
 */
@Service
class UserOnboardingService {

    private final JdbcClient jdbc;
    private final Clock clock;

    UserOnboardingService(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    void onboard(UUID userId) {
        Instant now = Instant.now(clock);
        jdbc.sql("INSERT INTO user_settings (user_id, created_at, updated_at) VALUES (:id, :now, :now)")
                .param("id", userId)
                .param("now", java.sql.Timestamp.from(now))
                .update();
    }
}
