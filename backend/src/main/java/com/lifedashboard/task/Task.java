package com.lifedashboard.task;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "tasks")
public class Task extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String title;

    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Horizon horizon;

    @Column(name = "planned_date")
    private LocalDate plannedDate;

    @Column(name = "start_time")
    private LocalTime startTime;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status = TaskStatus.TODO;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    @Column(name = "estimated_minutes")
    private Integer estimatedMinutes;

    @Column(name = "category_id")
    private UUID categoryId;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected Task() {
    }

    Task(UUID userId, String title, Horizon horizon, LocalDate plannedDate, int sortOrder) {
        this.userId = userId;
        this.title = title;
        this.horizon = horizon;
        this.plannedDate = plannedDate;
        this.sortOrder = sortOrder;
    }

    /** BR-TASK-2: entering DONE stamps the completion time, leaving DONE clears it. */
    void changeStatus(TaskStatus newStatus, Instant now) {
        if (newStatus == TaskStatus.DONE && status != TaskStatus.DONE) {
            completedAt = now;
        } else if (newStatus != TaskStatus.DONE) {
            completedAt = null;
        }
        status = newStatus;
    }

    void schedule(Horizon horizon, LocalDate plannedDate) {
        this.horizon = horizon;
        this.plannedDate = plannedDate;
        if (horizon != Horizon.DAY) {
            this.startTime = null;
        }
    }

    void setTitle(String title) {
        this.title = title;
    }

    void setNotes(String notes) {
        this.notes = notes;
    }

    void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    void setPriority(Priority priority) {
        this.priority = priority;
    }

    void setEstimatedMinutes(Integer estimatedMinutes) {
        this.estimatedMinutes = estimatedMinutes;
    }

    void setCategoryId(UUID categoryId) {
        this.categoryId = categoryId;
    }

    void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getTitle() {
        return title;
    }

    public String getNotes() {
        return notes;
    }

    public Horizon getHorizon() {
        return horizon;
    }

    public LocalDate getPlannedDate() {
        return plannedDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public Priority getPriority() {
        return priority;
    }

    public Integer getEstimatedMinutes() {
        return estimatedMinutes;
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
