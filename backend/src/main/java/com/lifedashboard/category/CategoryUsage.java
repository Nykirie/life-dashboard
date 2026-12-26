package com.lifedashboard.category;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Counts the records that reference each category; extended when finance transactions are added. */
@Component
class CategoryUsage {

    private final JdbcClient jdbc;

    CategoryUsage(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Map<UUID, Long> countsFor(UUID userId) {
        Map<UUID, Long> counts = new HashMap<>();
        jdbc.sql("SELECT category_id, count(*) AS n FROM tasks WHERE user_id = :userId AND category_id IS NOT NULL "
                        + "GROUP BY category_id")
                .param("userId", userId)
                .query((rs, row) -> {
                    counts.merge(rs.getObject("category_id", UUID.class), rs.getLong("n"), Long::sum);
                    return null;
                })
                .list();
        return counts;
    }
}
