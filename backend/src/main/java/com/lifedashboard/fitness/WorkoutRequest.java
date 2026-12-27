package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** The whole workout; the exercises are only for the gym. */
public record WorkoutRequest(
        @NotNull WorkoutKind kind,
        @NotNull LocalDate date,
        @NotBlank @Size(max = 120) String title,
        UUID planId,
        @Min(1) @Max(1440) Integer durationMinutes,
        @DecimalMin("0.01") @Digits(integer = 4, fraction = 2) BigDecimal distanceKm,
        @Size(max = 5000) String notes,
        @Size(max = 20) List<@NotNull Muscle> muscles,
        @NotNull @Size(max = 50) List<@NotNull @Valid WorkoutExercise> exercises) {
}
