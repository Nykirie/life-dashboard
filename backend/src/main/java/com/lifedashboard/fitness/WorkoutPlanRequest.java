package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.DayOfWeek;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/** The whole training day, for creating, saving and importing. */
public record WorkoutPlanRequest(
        @NotBlank @Size(max = 120) String name,
        @NotNull @Size(max = 50) List<@NotNull @Valid PlanExercise> exercises,
        Set<@NotNull DayOfWeek> weekdays,
        /* Chosen when it is created; a training day stays in its program. */
        UUID programId) {

    /** An import may leave the weekdays out. */
    public WorkoutPlanRequest {
        weekdays = weekdays == null ? Set.of() : weekdays;
    }
}
