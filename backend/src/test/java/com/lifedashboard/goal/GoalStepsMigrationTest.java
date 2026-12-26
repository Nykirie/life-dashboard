package com.lifedashboard.goal;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.List;
import liquibase.Contexts;
import liquibase.LabelExpression;
import liquibase.Liquibase;
import liquibase.database.DatabaseFactory;
import liquibase.database.jvm.JdbcConnection;
import liquibase.resource.ClassLoaderResourceAccessor;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.PostgreSQLContainer;

/** The vision page became part of the goals: nothing that was written there may be lost. */
class GoalStepsMigrationTest {

    private static final int NEW_CHANGE_SETS = 2;

    @Test
    void visionSectionsBecomeGoalsWithSteps() throws Exception {
        try (var postgres = new PostgreSQLContainer<>("postgres:18")) {
            postgres.start();
            try (Connection db = DriverManager.getConnection(postgres.getJdbcUrl(), postgres.getUsername(),
                    postgres.getPassword())) {
                var database = DatabaseFactory.getInstance().findCorrectDatabaseImplementation(new JdbcConnection(db));
                var liquibase = new Liquibase("db/changelog/db.changelog-master.yaml",
                        new ClassLoaderResourceAccessor(), database);
                int before = indexOf(liquibase, "011-goal-steps");
                liquibase.update(before, new Contexts(), new LabelExpression());
                run(db, """
                        INSERT INTO users (id, email, password_hash, display_name, created_at, updated_at) VALUES
                          ('00000000-0000-0000-0000-000000000001', 'a@example.com', 'x', 'A', now(), now()),
                          ('00000000-0000-0000-0000-000000000002', 'b@example.com', 'x', 'B', now(), now());
                        INSERT INTO files (id, user_id, original_name, content_type, size_bytes, storage_key, created_at, updated_at)
                          VALUES ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-000000000001',
                                  'a.png', 'image/png', 1, 'k', now(), now());
                        INSERT INTO user_settings (user_id, vision_board_image_file_id, created_at, updated_at) VALUES
                          ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000f1', now(), now()),
                          ('00000000-0000-0000-0000-000000000002', NULL, now(), now());
                        INSERT INTO goals (id, user_id, title, sort_order, created_at, updated_at) VALUES
                          (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', 'Climb', 4, now(), now());
                        INSERT INTO vision_sections (id, user_id, title, image_file_id, sort_order, created_at, updated_at) VALUES
                          ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000001', 'Cook', NULL, 1, now(), now()),
                          ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000001', 'Be fit',
                           '00000000-0000-0000-0000-0000000000f1', 0, now(), now());
                        INSERT INTO vision_items (id, section_id, group_title, text, done, sort_order, created_at, updated_at) VALUES
                          (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', 'Daily', 'Train', true, 0, now(), now()),
                          (gen_random_uuid(), '00000000-0000-0000-0000-0000000000a1', NULL, 'Run', false, 1, now(), now());
                        INSERT INTO challenges (id, user_id, name, start_date, duration_days, strict, created_at, updated_at) VALUES
                          (gen_random_uuid(), '00000000-0000-0000-0000-000000000001', '75', CURRENT_DATE - 2, 75, true, now(), now()),
                          (gen_random_uuid(), '00000000-0000-0000-0000-000000000002', 'old', CURRENT_DATE - 90, 75, false, now(), now());
                        """);

                liquibase.update(NEW_CHANGE_SETS, new Contexts(), new LabelExpression());

                assertThat(rows(db, "SELECT title || ' ' || sort_order || ' ' || (image_file_id IS NOT NULL) "
                        + "FROM goals ORDER BY sort_order"))
                        .containsExactly("Climb 4 false", "Be fit 5 true", "Cook 6 false");
                assertThat(rows(db, "SELECT concat_ws(' ', g.title, s.group_title, s.text, s.done) "
                        + "FROM goal_steps s JOIN goals g ON g.id = s.goal_id ORDER BY s.sort_order"))
                        .containsExactly("Be fit Daily Train t", "Be fit Run f");
                assertThat(rows(db, "SELECT show_challenges || ' ' || show_vision_board FROM users ORDER BY email"))
                        .containsExactly("true true", "false false");
                assertThat(rows(db, "SELECT count(*)::text FROM vision_items")).containsExactly("2");
            }
        }
    }

    private static int indexOf(Liquibase liquibase, String id) throws Exception {
        List<String> ids = liquibase.getDatabaseChangeLog().getChangeSets().stream().map(c -> c.getId()).toList();
        assertThat(ids).contains(id);
        return ids.indexOf(id);
    }

    private static void run(Connection db, String sql) throws Exception {
        try (var statement = db.createStatement()) {
            statement.execute(sql);
        }
        if (!db.getAutoCommit()) {
            db.commit();
        }
    }

    private static List<String> rows(Connection db, String sql) throws Exception {
        List<String> values = new ArrayList<>();
        try (var statement = db.createStatement(); ResultSet result = statement.executeQuery(sql)) {
            while (result.next()) {
                values.add(result.getString(1));
            }
        }
        return values;
    }
}
