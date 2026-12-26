package com.lifedashboard.habit;


import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/** Every active habit in the wanted order. */
public record ReorderHabitsRequest(@NotEmpty List<@NotNull UUID> ids) {
}
