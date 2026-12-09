package com.lifedashboard.task;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record CreateTaskRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 20000) String notes,
        @NotNull Horizon horizon,
        LocalDate plannedDate,
        LocalTime startTime,
        TaskStatus status,
        Priority priority,
        @Min(0) Integer estimatedMinutes,
        UUID categoryId) {
}
