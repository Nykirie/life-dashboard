package com.lifedashboard.fitness;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Without {@code enabled} it stays as it was; a new one is enabled. */
record TrainingProgramRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 5000) String notes,
        Boolean enabled) {
}
