package com.lifedashboard.fitness;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Both sent and returned; without muscles it counts for none of them. */
record ExerciseMusclesDto(
        @NotBlank @Size(max = 120) String name,
        @NotNull List<@NotNull Muscle> muscles) {

    static ExerciseMusclesDto of(ExerciseMuscles exercise) {
        return new ExerciseMusclesDto(exercise.getName(),
                exercise.getMuscles().stream().sorted().toList());
    }
}
