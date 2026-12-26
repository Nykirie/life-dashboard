package com.lifedashboard.challenge;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.util.List;

public record ChallengeRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 2000) String description,
        @NotNull LocalDate startDate,
        @Min(1) @Max(365) int durationDays,
        boolean strict,
        @NotEmpty @Size(max = 20) List<@NotNull @Valid Rule> rules) {

    public record Rule(@NotBlank @Size(max = 150) String text, @Size(max = 40) String habitKey) {
    }
}
