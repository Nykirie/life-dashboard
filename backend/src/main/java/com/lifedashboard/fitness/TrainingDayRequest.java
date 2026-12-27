package com.lifedashboard.fitness;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

record TrainingDayRequest(@NotNull @Size(max = 20) List<@NotNull @Valid TrainingItem> items) {
}
