package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;

/** An exercise from the user's own list to choose from (BR-FIT-11). */
@Entity
@Table(name = "exercises")
class Exercise extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    @Column(name = "main_muscle", nullable = false)
    @Enumerated(EnumType.STRING)
    private Muscle mainMuscle;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Equipment equipment;

    @Column(nullable = false)
    private int sets;

    @Column(nullable = false)
    private int reps;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private ExerciseUnit unit;

    @Column(name = "how_to")
    private String howTo;

    @Column(name = "how_to_en")
    private String howToEn;

    protected Exercise() {
    }

    Exercise(UUID userId, String name, ExerciseRequest data) {
        this.userId = userId;
        this.name = name;
        this.mainMuscle = data.muscles().getFirst();
        this.equipment = data.equipment();
        this.sets = data.sets();
        this.reps = data.reps();
        this.unit = data.unit();
        this.howTo = data.howTo();
        this.howToEn = data.howToEn();
    }

    ExerciseResponse toResponse() {
        return new ExerciseResponse(getId(), name, mainMuscle, equipment, sets, reps, unit, howTo, howToEn);
    }
}
