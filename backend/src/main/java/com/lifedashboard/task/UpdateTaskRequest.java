package com.lifedashboard.task;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Partial update (PATCH). A class rather than a record because an absent field and an explicit
 * {@code null} (clear the value) must be told apart: the setters record which fields were sent.
 */
public class UpdateTaskRequest {

    private final Set<String> present = new HashSet<>();

    @Size(max = 200)
    private String title;
    @Size(max = 20000)
    private String notes;
    private Horizon horizon;
    private LocalDate plannedDate;
    private LocalTime startTime;
    private TaskStatus status;
    private Priority priority;
    @Min(0)
    private Integer estimatedMinutes;
    private UUID categoryId;

    boolean has(String field) {
        return present.contains(field);
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
        present.add("title");
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
        present.add("notes");
    }

    public Horizon getHorizon() {
        return horizon;
    }

    public void setHorizon(Horizon horizon) {
        this.horizon = horizon;
        present.add("horizon");
    }

    public LocalDate getPlannedDate() {
        return plannedDate;
    }

    public void setPlannedDate(LocalDate plannedDate) {
        this.plannedDate = plannedDate;
        present.add("plannedDate");
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
        present.add("startTime");
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
        present.add("status");
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
        present.add("priority");
    }

    public Integer getEstimatedMinutes() {
        return estimatedMinutes;
    }

    public void setEstimatedMinutes(Integer estimatedMinutes) {
        this.estimatedMinutes = estimatedMinutes;
        present.add("estimatedMinutes");
    }

    public UUID getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(UUID categoryId) {
        this.categoryId = categoryId;
        present.add("categoryId");
    }
}
