package com.lifedashboard.goal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record GoalImport(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 5000) String description,
        @Size(max = 10) List<@NotBlank @Size(max = 40) String> tags,
        LocalDate targetDate,
        LocalDate completedAt,
        @Size(max = 200) List<@NotNull @Valid GoalStepRequest> steps) {
}
