package com.lifedashboard.habit;


import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Creates the five starter habits: few enough to tick every day, more can be added later. */
@Component
public class HabitDefaults {

    private record Seed(String key, String icon, String color) {
    }

    private static final List<Seed> SEEDS = List.of(
            new Seed("WORKOUT", "💪", "#6BA368"),
            new Seed("STRETCH", "🧘", "#9B8AC4"),
            new Seed("READ", "📖", "#E0A458"),
            new Seed("WATER", "💧", "#5B8DB8"),
            new Seed("SLEEP", "🌙", "#B5838D"));

    private final JdbcClient jdbc;
    private final Clock clock;

    HabitDefaults(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    /** Runs inside the caller's transaction; the user row must already be flushed. */
    public void createFor(UUID userId, LocalDate startDate) {
        Timestamp now = Timestamp.from(Instant.now(clock));
        for (int i = 0; i < SEEDS.size(); i++) {
            Seed seed = SEEDS.get(i);
            jdbc.sql("INSERT INTO habits (id, user_id, system_key, icon, color, frequency, start_date, sort_order, "
                            + "created_at, updated_at) VALUES (:id, :userId, :key, :icon, :color, 'DAILY', :start, :order, :now, :now)")
                    .param("id", UUID.randomUUID())
                    .param("userId", userId)
                    .param("key", seed.key())
                    .param("icon", seed.icon())
                    .param("color", seed.color())
                    .param("start", startDate)
                    .param("order", i)
                    .param("now", now)
                    .update();
        }
    }
}
