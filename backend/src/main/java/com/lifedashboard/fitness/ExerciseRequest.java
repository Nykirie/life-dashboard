package com.lifedashboard.fitness;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** The first muscle is the main one; {@code translation} is the name in the other language, if there is one. */
record ExerciseRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 120) String translation,
        @NotEmpty List<@NotNull Muscle> muscles,
        @NotNull Equipment equipment,
        @Min(1) @Max(50) int sets,
        @Min(1) @Max(1000) int reps,
        @NotNull ExerciseUnit unit,
        @Size(max = 1000) String howTo,
        @Size(max = 1000) String howToEn) {
}
