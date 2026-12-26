package com.lifedashboard.challenge;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "challenges")
class Challenge extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "duration_days", nullable = false)
    private int durationDays;

    /** One missed day ends a strict challenge. */
    @Column(nullable = false)
    private boolean strict;

    protected Challenge() {
    }

    Challenge(UUID userId, String name, String description, LocalDate startDate, int durationDays, boolean strict) {
        this.userId = userId;
        this.name = name;
        this.description = description;
        this.startDate = startDate;
        this.durationDays = durationDays;
        this.strict = strict;
    }

    /** The same challenge from another day. */
    Challenge restartOn(LocalDate start) {
        return new Challenge(userId, name, description, start, durationDays, strict);
    }

    LocalDate lastDay() {
        return startDate.plusDays(durationDays - 1L);
    }

    /**
     * BR-CH-2. Yesterday can still be ticked, so a strict challenge fails only when an earlier day is missing.
     */
    ChallengeStatus statusOn(LocalDate today, Set<LocalDate> completeDays) {
        if (today.isBefore(startDate)) {
            return ChallengeStatus.UPCOMING;
        }
        if (strict) {
            LocalDate closed = today.minusDays(1).isAfter(lastDay()) ? lastDay().plusDays(1) : today.minusDays(1);
            if (closed.isAfter(startDate) && !startDate.datesUntil(closed).allMatch(completeDays::contains)) {
                return ChallengeStatus.FAILED;
            }
            if (today.isAfter(lastDay()) && !completeDays.contains(lastDay())) {
                return ChallengeStatus.ACTIVE;
            }
        }
        return today.isAfter(lastDay()) ? ChallengeStatus.COMPLETED : ChallengeStatus.ACTIVE;
    }

    /** Days that can be ticked now: in a strict challenge today and yesterday, otherwise every day so far. */
    boolean isOpenOn(LocalDate date, LocalDate today) {
        return !date.isBefore(startDate) && !date.isAfter(lastDay()) && !date.isAfter(today)
                && (!strict || !date.isBefore(today.minusDays(1)));
    }

    int dayNumber(LocalDate today) {
        return (int) Math.clamp(ChronoUnit.DAYS.between(startDate, today) + 1, 0, durationDays);
    }

    void update(String newName, String newDescription, LocalDate newStart, int newDuration, boolean newStrict) {
        this.name = newName;
        this.description = newDescription;
        this.startDate = newStart;
        this.durationDays = newDuration;
        this.strict = newStrict;
    }

    String getName() {
        return name;
    }

    String getDescription() {
        return description;
    }

    LocalDate getStartDate() {
        return startDate;
    }

    int getDurationDays() {
        return durationDays;
    }

    boolean isStrict() {
        return strict;
    }
}
