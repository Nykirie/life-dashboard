package com.lifedashboard.fitness;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** For saving and importing; an empty translation takes it away. */
public record TrainingNameRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @Size(max = 120) String translation) {
}
