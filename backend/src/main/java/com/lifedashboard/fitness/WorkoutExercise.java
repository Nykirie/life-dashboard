package com.lifedashboard.fitness;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/** One exercise as it was done; {@code weightKg} is null without added weight. */
@Embeddable
public record WorkoutExercise(
        @NotBlank @Size(max = 120) String name,
        @Min(1) @Max(50) int sets,
        @Min(1) @Max(1000) int reps,
        @DecimalMin("0") @DecimalMax("9999") @Column(name = "weight_kg") BigDecimal weightKg) {
}
