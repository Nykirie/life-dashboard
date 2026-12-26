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
import java.util.UUID;

public record ChallengeRequest(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 2000) String description,
        @NotNull LocalDate startDate,
        @Min(1) @Max(365) int durationDays,
        boolean strict,
        @NotEmpty @Size(max = 20) List<@NotNull @Valid Rule> rules) {

    /** {@code id} is that of a rule that stays when a challenge is changed, and empty for a new one. */
    public record Rule(UUID id, @NotBlank @Size(max = 150) String text, @Size(max = 40) String habitKey) {
    }
}
