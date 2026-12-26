package com.lifedashboard.goal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** The whole goal, for both creating and saving; a missing optional field means empty. */
public record GoalRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 5000) String description,
        @Size(max = 10) List<@NotBlank @Size(max = 40) String> tags,
        LocalDate targetDate,
        UUID imageFileId) {
}
