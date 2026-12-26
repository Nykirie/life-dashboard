package com.lifedashboard.habit;


import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

/** Every field is optional; a field that is {@code null} is left unchanged. */
public record UpdateHabitRequest(
        @Size(max = 80) @Pattern(regexp = ".*\\S.*", message = "must not be blank") String name,
        @Size(max = 16) @Pattern(regexp = ".*\\S.*", message = "must not be blank") String icon,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$") String color,
        HabitFrequency frequency,
        @Min(1) @Max(7) Integer weeklyTarget,
        LocalDate startDate) {
}
