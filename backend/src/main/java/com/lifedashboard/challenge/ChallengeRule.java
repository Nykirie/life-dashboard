package com.lifedashboard.challenge;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "challenge_rules")
class ChallengeRule extends BaseEntity {

    @Column(name = "challenge_id", nullable = false, updatable = false)
    private UUID challengeId;

    @Column(nullable = false)
    private String text;

    /** The starter habit that ticks this rule, and is ticked by it. */
    @Column(name = "habit_key")
    private String habitKey;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    /** Empty when the rule is there from the first day. */
    @Column(name = "counts_from")
    private LocalDate countsFrom;

    protected ChallengeRule() {
    }

    ChallengeRule(UUID challengeId, String text, String habitKey, int sortOrder, LocalDate countsFrom) {
        this.challengeId = challengeId;
        this.text = text;
        this.habitKey = habitKey;
        this.sortOrder = sortOrder;
        this.countsFrom = countsFrom;
    }

    void update(String newText, String newHabitKey, int newSortOrder) {
        this.text = newText;
        this.habitKey = newHabitKey;
        this.sortOrder = newSortOrder;
    }

    boolean countsOn(LocalDate day) {
        return countsFrom == null || !day.isBefore(countsFrom);
    }

    LocalDate getCountsFrom() {
        return countsFrom;
    }

    UUID getChallengeId() {
        return challengeId;
    }

    String getText() {
        return text;
    }

    String getHabitKey() {
        return habitKey;
    }

    int getSortOrder() {
        return sortOrder;
    }
}
