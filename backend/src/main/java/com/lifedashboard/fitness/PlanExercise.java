package com.lifedashboard.fitness;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** One line of a training day, such as "Squat, 4 x 12". */
@Embeddable
public record PlanExercise(
        @NotBlank @Size(max = 120) String name,
        @Min(1) @Max(50) int sets,
        @Min(1) @Max(1000) int reps) {
}
