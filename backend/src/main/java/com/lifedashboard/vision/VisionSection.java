package com.lifedashboard.vision;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "vision_sections")
class VisionSection extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String title;

    @Column(name = "image_file_id")
    private UUID imageFileId;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected VisionSection() {
    }

    VisionSection(UUID userId, String title, UUID imageFileId, int sortOrder) {
        this.userId = userId;
        this.title = title;
        this.imageFileId = imageFileId;
        this.sortOrder = sortOrder;
    }

    void update(String title, UUID imageFileId) {
        this.title = title;
        this.imageFileId = imageFileId;
    }

    void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    String getTitle() {
        return title;
    }

    UUID getImageFileId() {
        return imageFileId;
    }

    int getSortOrder() {
        return sortOrder;
    }
}
