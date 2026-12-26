package com.lifedashboard.mood;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/** How one day felt, each from 1 (low) to 5 (high). At least one of the two is set. */
@Entity
@Table(name = "mood_entries")
class MoodEntry extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "entry_date", nullable = false, updatable = false)
    private LocalDate date;

    private Integer mood;

    private Integer energy;

    protected MoodEntry() {
    }

    MoodEntry(UUID userId, LocalDate date) {
        this.userId = userId;
        this.date = date;
    }

    void rate(Integer mood, Integer energy) {
        this.mood = mood;
        this.energy = energy;
    }

    LocalDate getDate() {
        return date;
    }

    Integer getMood() {
        return mood;
    }

    Integer getEnergy() {
        return energy;
    }
}
