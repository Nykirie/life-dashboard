package com.lifedashboard.category;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Every field is optional; a field that is {@code null} is left unchanged. */
public record UpdateCategoryRequest(
        @Size(min = 1, max = 60) String name,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$") String color,
        Boolean event) {
}
