package com.lifedashboard.vision;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;

/** Every section in the wanted order. */
public record ReorderSectionsRequest(@NotEmpty List<@NotNull UUID> ids) {
}
