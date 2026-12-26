package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "workouts")
class Workout extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    /** The training day it followed, if any. */
    @Column(name = "plan_id")
    private UUID planId;

    @Column(name = "workout_date", nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String title;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    private String notes;

    @ElementCollection
    @CollectionTable(name = "workout_exercises", joinColumns = @JoinColumn(name = "workout_id"))
    @OrderColumn(name = "position")
    private List<WorkoutExercise> exercises = new ArrayList<>();

    protected Workout() {
    }

    Workout(UUID userId) {
        this.userId = userId;
    }

    void write(WorkoutRequest request) {
        this.planId = request.planId();
        this.date = request.date();
        this.title = request.title().strip();
        this.durationMinutes = request.durationMinutes();
        this.notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().strip();
        this.exercises.clear();
        this.exercises.addAll(request.exercises());
    }

    UUID getPlanId() {
        return planId;
    }

    LocalDate getDate() {
        return date;
    }

    String getTitle() {
        return title;
    }

    Integer getDurationMinutes() {
        return durationMinutes;
    }

    String getNotes() {
        return notes;
    }

    List<WorkoutExercise> getExercises() {
        return exercises;
    }
}
