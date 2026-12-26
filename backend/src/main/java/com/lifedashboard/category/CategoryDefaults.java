package com.lifedashboard.category;

import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Creates the starter categories of SPEC 4.4 for a new user. */
@Component
public class CategoryDefaults {

    private record Seed(CategoryKind kind, String key, String color, boolean event) {
    }

    private static final List<Seed> SEEDS = List.of(
            new Seed(CategoryKind.TASK, "TRAVEL", "#5B8DB8", true),
            new Seed(CategoryKind.TASK, "GOING_OUT", "#C97B84", true),
            new Seed(CategoryKind.TASK, "TRAINING", "#6BA368", false),
            new Seed(CategoryKind.TASK, "DOCTOR", "#B5838D", false),
            new Seed(CategoryKind.TASK, "BEAUTY", "#D4A5C0", false),
            new Seed(CategoryKind.TASK, "ACTIVITY", "#E0A458", false),
            new Seed(CategoryKind.TASK, "FAMILY", "#9B8AC4", true),
            new Seed(CategoryKind.TASK, "HOUSE", "#A68A64", false),
            new Seed(CategoryKind.TASK, "EVENT", "#D98B5F", true),
            new Seed(CategoryKind.EXPENSE, "GROCERIES", "#6BA368", false),
            new Seed(CategoryKind.EXPENSE, "FOOD_DELIVERY", "#E0A458", false),
            new Seed(CategoryKind.EXPENSE, "BILLS", "#A68A64", false),
            new Seed(CategoryKind.EXPENSE, "HOME", "#D98B5F", false),
            new Seed(CategoryKind.EXPENSE, "CAR", "#5B8DB8", false),
            new Seed(CategoryKind.EXPENSE, "TAXI", "#D9B44A", false),
            new Seed(CategoryKind.EXPENSE, "MEDICINE", "#B5838D", false),
            new Seed(CategoryKind.EXPENSE, "BEAUTY", "#D4A5C0", false),
            new Seed(CategoryKind.EXPENSE, "CLOTHES", "#9B8AC4", false),
            new Seed(CategoryKind.EXPENSE, "GADGETS", "#7D8CA3", false),
            new Seed(CategoryKind.EXPENSE, "ACTIVITIES", "#C97B84", false),
            new Seed(CategoryKind.EXPENSE, "BOOKS", "#8A9A5B", false),
            new Seed(CategoryKind.EXPENSE, "GIFTS", "#C2694F", false),
            new Seed(CategoryKind.EXPENSE, "TRAVEL", "#6FA8A0", false),
            new Seed(CategoryKind.EXPENSE, "SUBSCRIPTIONS", "#8C8C8C", false),
            new Seed(CategoryKind.EXPENSE, "OTHER", "#B0A99F", false),
            new Seed(CategoryKind.INCOME, "SALARY", "#6BA368", false),
            new Seed(CategoryKind.INCOME, "FREELANCE", "#6FA8A0", false),
            new Seed(CategoryKind.INCOME, "OTHER", "#B0A99F", false));

    private final JdbcClient jdbc;
    private final Clock clock;

    CategoryDefaults(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    /** Runs inside the user-creation transaction; the user row must already be flushed. */
    public void createFor(UUID userId) {
        Timestamp now = Timestamp.from(Instant.now(clock));
        int[] order = new int[CategoryKind.values().length];
        for (Seed seed : SEEDS) {
            jdbc.sql("INSERT INTO categories (id, user_id, kind, system_key, color, is_event, sort_order, "
                            + "created_at, updated_at) VALUES (:id, :userId, :kind, :key, :color, :event, :order, :now, :now)")
                    .param("id", UUID.randomUUID())
                    .param("userId", userId)
                    .param("kind", seed.kind().name())
                    .param("key", seed.key())
                    .param("color", seed.color())
                    .param("event", seed.event())
                    .param("order", order[seed.kind().ordinal()]++)
                    .param("now", now)
                    .update();
        }
    }
}
