package com.lifedashboard.challenge;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** {@code dayNumber} is 0 before the start. */
public record ChallengeResponse(UUID id, String name, String description, LocalDate startDate, LocalDate lastDay,
        int durationDays, boolean strict, ChallengeStatus status, int dayNumber, long completedDays,
        List<Rule> rules) {

    /** {@code doneDates} are within the days of the challenge, the oldest first. {@code countsFrom} is set for a rule
     * added later. */
    public record Rule(UUID id, String text, String habitKey, LocalDate countsFrom, List<LocalDate> doneDates) {
    }
}
