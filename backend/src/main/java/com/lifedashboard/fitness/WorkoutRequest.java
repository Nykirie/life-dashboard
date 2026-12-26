package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** The whole workout; the exercises may be empty, for example for a run. */
public record WorkoutRequest(
        @NotNull LocalDate date,
        @NotBlank @Size(max = 120) String title,
        UUID planId,
        @Min(1) @Max(1440) Integer durationMinutes,
        @Size(max = 5000) String notes,
        @NotNull @Size(max = 50) List<@NotNull @Valid WorkoutExercise> exercises) {
}
