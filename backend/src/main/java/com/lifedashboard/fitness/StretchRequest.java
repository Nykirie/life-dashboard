package com.lifedashboard.fitness;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Set;

/** The whole stretch, for creating, saving and importing. */
public record StretchRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 2000) String description,
        @Size(max = 2000) String benefits,
        @NotNull Set<@NotNull BodyArea> areas) {
}
