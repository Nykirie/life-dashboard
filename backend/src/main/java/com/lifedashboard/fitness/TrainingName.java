package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

/** What an exercise or a training day is called in the other language (BR-FIT-10). */
@Entity
@Table(name = "training_names")
class TrainingName extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    /** As it is written in the programs and workouts, which never change with the language. */
    @Column(nullable = false, updatable = false)
    private String name;

    @Column(nullable = false)
    private String translation;

    protected TrainingName() {
    }

    TrainingName(UUID userId, String name) {
        this.userId = userId;
        this.name = name;
    }

    void translate(String translation) {
        this.translation = translation;
    }

    String getName() {
        return name;
    }

    String getTranslation() {
        return translation;
    }
}
