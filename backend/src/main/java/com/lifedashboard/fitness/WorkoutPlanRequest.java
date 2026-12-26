package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** The whole training day, for creating, saving and importing. */
public record WorkoutPlanRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @Size(max = 50) List<@NotNull @Valid PlanExercise> exercises) {
}
