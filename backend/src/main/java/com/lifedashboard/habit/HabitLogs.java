package com.lifedashboard.habit;


import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Reads and writes the days a habit was done; a row means "done" (SPEC 4.2). */
@Component
class HabitLogs {

    private final JdbcClient jdbc;
    private final Clock clock;

    HabitLogs(JdbcClient jdbc, Clock clock) {
        this.jdbc = jdbc;
        this.clock = clock;
    }

    /** The whole history of the user in one query (BR-HAB-9); habits without a done day are absent. */
    Map<UUID, Set<LocalDate>> doneDaysOf(UUID userId) {
        Map<UUID, Set<LocalDate>> days = new HashMap<>();
        jdbc.sql("SELECT habit_id, log_date FROM habit_logs WHERE user_id = :userId")
                .param("userId", userId)
                .query(rs -> {
                    days.computeIfAbsent(rs.getObject("habit_id", UUID.class), id -> new HashSet<>())
                            .add(rs.getObject("log_date", LocalDate.class));
                });
        return days;
    }

    Set<LocalDate> doneDaysOfHabit(UUID habitId) {
        return new HashSet<>(jdbc.sql("SELECT log_date FROM habit_logs WHERE habit_id = :habitId")
                .param("habitId", habitId)
                .query((rs, row) -> rs.getObject("log_date", LocalDate.class))
                .list());
    }

    /** Idempotent: marking a day that is already done changes nothing. */
    void add(UUID userId, UUID habitId, LocalDate date, boolean automatic) {
        jdbc.sql("INSERT INTO habit_logs (id, user_id, habit_id, log_date, automatic, created_at, updated_at) "
                        + "VALUES (:id, :userId, :habitId, :date, :automatic, :now, :now) ON CONFLICT (habit_id, log_date) DO NOTHING")
                .param("id", UUID.randomUUID())
                .param("userId", userId)
                .param("habitId", habitId)
                .param("date", date)
                .param("automatic", automatic)
                .param("now", Timestamp.from(Instant.now(clock)))
                .update();
    }

    /** Leaves a day that was ticked by hand. */
    void removeAutomatic(UUID habitId, LocalDate date) {
        jdbc.sql("DELETE FROM habit_logs WHERE habit_id = :habitId AND log_date = :date AND automatic")
                .param("habitId", habitId)
                .param("date", date)
                .update();
    }

    void remove(UUID habitId, LocalDate date) {
        jdbc.sql("DELETE FROM habit_logs WHERE habit_id = :habitId AND log_date = :date")
                .param("habitId", habitId)
                .param("date", date)
                .update();
    }
}
