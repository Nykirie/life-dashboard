package com.lifedashboard.category;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Counts the records that reference each category. */
@Component
class CategoryUsage {

    private final JdbcClient jdbc;

    CategoryUsage(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    Map<UUID, Long> countsFor(UUID userId) {
        Map<UUID, Long> counts = new HashMap<>();
        jdbc.sql("""
                        SELECT category_id, count(*) AS n FROM (
                            SELECT category_id FROM tasks WHERE user_id = :userId
                            UNION ALL SELECT category_id FROM transactions WHERE user_id = :userId
                            UNION ALL SELECT category_id FROM bills WHERE user_id = :userId) used
                        WHERE category_id IS NOT NULL GROUP BY category_id""")
                .param("userId", userId)
                .query((rs, row) -> {
                    counts.merge(rs.getObject("category_id", UUID.class), rs.getLong("n"), Long::sum);
                    return null;
                })
                .list();
        return counts;
    }
}
