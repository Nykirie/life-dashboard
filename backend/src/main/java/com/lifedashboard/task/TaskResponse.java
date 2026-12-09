package com.lifedashboard.task;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record TaskResponse(UUID id, String title, String notes, Horizon horizon, LocalDate plannedDate,
        LocalTime startTime, TaskStatus status, Priority priority, Integer estimatedMinutes, UUID categoryId,
        Instant completedAt, int sortOrder, Instant createdAt, Instant updatedAt) {

    static TaskResponse of(Task task) {
        return new TaskResponse(task.getId(), task.getTitle(), task.getNotes(), task.getHorizon(),
                task.getPlannedDate(), task.getStartTime(), task.getStatus(), task.getPriority(),
                task.getEstimatedMinutes(), task.getCategoryId(), task.getCompletedAt(), task.getSortOrder(),
                task.getCreatedAt(), task.getUpdatedAt());
    }
}
