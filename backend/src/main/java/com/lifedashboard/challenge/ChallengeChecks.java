package com.lifedashboard.challenge;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** The days a rule was kept; a row means "kept". */
@Component
class ChallengeChecks {

    private final JdbcClient jdbc;

    ChallengeChecks(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Map<UUID, Set<LocalDate>> ofUser(UUID userId) {
        Map<UUID, Set<LocalDate>> days = new HashMap<>();
        jdbc.sql("""
                        SELECT k.rule_id, k.check_date FROM challenge_checks k
                        JOIN challenge_rules r ON r.id = k.rule_id
                        JOIN challenges c ON c.id = r.challenge_id WHERE c.user_id = :userId""")
                .param("userId", userId)
                .query(rs -> {
                    days.computeIfAbsent(rs.getObject("rule_id", UUID.class), id -> new HashSet<>())
                            .add(rs.getObject("check_date", LocalDate.class));
                });
        return days;
    }

    void add(UUID ruleId, LocalDate date) {
        jdbc.sql("INSERT INTO challenge_checks (rule_id, check_date) VALUES (:rule, :date) ON CONFLICT DO NOTHING")
                .param("rule", ruleId).param("date", date).update();
    }

    void remove(UUID ruleId, LocalDate date) {
        jdbc.sql("DELETE FROM challenge_checks WHERE rule_id = :rule AND check_date = :date")
                .param("rule", ruleId).param("date", date).update();
    }
}
