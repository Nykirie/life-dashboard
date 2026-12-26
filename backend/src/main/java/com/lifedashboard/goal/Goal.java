package com.lifedashboard.goal;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.Collection;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/** A goal is active until {@code completedAt} is set. */
@Entity
@Table(name = "goals")
class Goal extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String title;

    private String description;

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Column(name = "completed_at")
    private LocalDate completedAt;

    @Column(name = "image_file_id")
    private UUID imageFileId;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @ElementCollection
    @CollectionTable(name = "goal_tags", joinColumns = @JoinColumn(name = "goal_id"))
    @Column(name = "tag", nullable = false)
    private Set<String> tags = new HashSet<>();

    protected Goal() {
    }

    Goal(UUID userId, int sortOrder) {
        this.userId = userId;
        this.sortOrder = sortOrder;
    }

    void setDetails(String title, String description, LocalDate targetDate, Collection<String> tags) {
        this.title = title;
        this.description = description;
        this.targetDate = targetDate;
        this.tags.retainAll(tags);
        this.tags.addAll(tags);
    }

    void setImageFileId(UUID imageFileId) {
        this.imageFileId = imageFileId;
    }

    void setCompletedAt(LocalDate completedAt) {
        this.completedAt = completedAt;
    }

    String getTitle() {
        return title;
    }

    String getDescription() {
        return description;
    }

    LocalDate getTargetDate() {
        return targetDate;
    }

    LocalDate getCompletedAt() {
        return completedAt;
    }

    UUID getImageFileId() {
        return imageFileId;
    }

    int getSortOrder() {
        return sortOrder;
    }

    Set<String> getTags() {
        return tags;
    }
}
