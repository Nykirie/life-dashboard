package com.lifedashboard.user;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Partial update: null fields are left unchanged. */
public record UpdateMeRequest(
        @Size(min = 1, max = 100) @Pattern(regexp = ".*\\S.*", message = "must not be blank") String displayName,
        @Pattern(regexp = "en|bg") String locale,
        @Size(max = 50) String timeZone,
        WeekStart weekStart,
        @Pattern(regexp = "[A-Za-z]{3}") String currency,
        Boolean showChallenges,
        Boolean showVisionBoard,
        Boolean editPastDays) {
}
