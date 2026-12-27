package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.DayOfWeek;
import java.util.Set;

/** For creating, saving and importing. */
public record TrainingSlotRequest(
        @NotNull @Valid TrainingItem item,
        boolean regular,
        @NotEmpty Set<@NotNull DayOfWeek> weekdays) {
}
