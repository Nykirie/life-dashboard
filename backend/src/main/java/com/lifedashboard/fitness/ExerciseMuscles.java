package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/** The muscles that the user chose for an exercise, instead of the guess from its name (BR-FIT-8). */
@Entity
@Table(name = "exercise_muscles")
class ExerciseMuscles extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false, updatable = false)
    private String name;

    @ElementCollection
    @CollectionTable(name = "exercise_muscle_parts", joinColumns = @JoinColumn(name = "exercise_id"))
    @Column(name = "muscle", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<Muscle> muscles = new HashSet<>();

    protected ExerciseMuscles() {
    }

    ExerciseMuscles(UUID userId, String name) {
        this.userId = userId;
        this.name = name;
    }

    void choose(Set<Muscle> chosen) {
        muscles.retainAll(chosen);
        muscles.addAll(chosen);
    }

    String getName() {
        return name;
    }

    Set<Muscle> getMuscles() {
        return muscles;
    }
}
