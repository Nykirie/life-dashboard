package com.lifedashboard.vision;

import com.lifedashboard.file.FileService;
import java.time.Clock;
import java.time.Instant;
import java.sql.Timestamp;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class VisionService {

    private final FileService files;
    private final JdbcClient jdbc;
    private final Clock clock;

    VisionService(FileService files, JdbcClient jdbc, Clock clock) {
        this.files = files;
        this.jdbc = jdbc;
        this.clock = clock;
    }

    VisionResponse get(UUID userId) {
        return new VisionResponse(boardImage(userId));
    }

    @Transactional
    void setBoardImage(UUID userId, UUID fileId) {
        files.requireOwned(userId, fileId);
        UUID old = boardImage(userId);
        jdbc.sql("UPDATE user_settings SET vision_board_image_file_id = :file, updated_at = :now WHERE user_id = :user")
                .param("file", fileId, java.sql.Types.OTHER)
                .param("now", Timestamp.from(Instant.now(clock)))
                .param("user", userId)
                .update();
        files.release(old, fileId);
    }

    private UUID boardImage(UUID userId) {
        return jdbc.sql("""
                SELECT vision_board_image_file_id FROM user_settings
                WHERE user_id = :user AND vision_board_image_file_id IS NOT NULL
                """).param("user", userId).query(UUID.class).optional().orElse(null);
    }
}
