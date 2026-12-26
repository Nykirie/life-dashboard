package com.lifedashboard.habit;


import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** {@code startDate} defaults to today; {@code weeklyTarget} is required for weekly habits. */
public record CreateHabitRequest(
        @NotBlank @Size(max = 80) String name,
        @NotBlank @Size(max = 16) String icon,
        @NotNull @Pattern(regexp = "^#[0-9a-fA-F]{6}$") String color,
        @NotNull HabitFrequency frequency,
        @Min(1) @Max(7) Integer weeklyTarget,
        LocalDate startDate) {
}
