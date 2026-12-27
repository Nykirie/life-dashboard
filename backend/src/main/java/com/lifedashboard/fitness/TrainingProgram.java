package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

/** A saved program for the gym; its training days are {@link WorkoutPlan}s. */
@Entity
@Table(name = "training_programs")
class TrainingProgram extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    private String notes;

    /** Only the training days of an enabled one are offered. */
    @Column(nullable = false)
    private boolean enabled = true;

    protected TrainingProgram() {
    }

    TrainingProgram(UUID userId, String name) {
        this.userId = userId;
        this.name = name;
    }

    void write(TrainingProgramRequest request) {
        this.name = request.name().strip();
        this.notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().strip();
        if (request.enabled() != null) {
            this.enabled = request.enabled();
        }
    }

    String getName() {
        return name;
    }

    String getNotes() {
        return notes;
    }

    boolean isEnabled() {
        return enabled;
    }
}
