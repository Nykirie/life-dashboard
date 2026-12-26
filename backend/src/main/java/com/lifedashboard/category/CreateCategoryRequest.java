package com.lifedashboard.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateCategoryRequest(
        @NotNull CategoryKind kind,
        @NotBlank @Size(max = 60) String name,
        @NotNull @Pattern(regexp = "^#[0-9a-fA-F]{6}$") String color,
        Boolean event) {
}
