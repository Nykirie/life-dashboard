package com.lifedashboard.challenge;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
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

    protected ChallengeRule() {
    }

    ChallengeRule(UUID challengeId, String text, String habitKey, int sortOrder) {
        this.challengeId = challengeId;
        this.text = text;
        this.habitKey = habitKey;
        this.sortOrder = sortOrder;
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
