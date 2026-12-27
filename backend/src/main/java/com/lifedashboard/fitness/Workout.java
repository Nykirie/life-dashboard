package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "workouts")
class Workout extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    /** The training day it followed, if any. */
    @Column(name = "plan_id")
    private UUID planId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkoutKind kind;

    @Column(name = "workout_date", nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String title;

    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    /** Only for a run. */
    @Column(name = "distance_km")
    private BigDecimal distanceKm;

    private String notes;

    /** Null when the user did not say which; then they follow from the exercises (BR-FIT-8). */
    @JdbcTypeCode(SqlTypes.ARRAY)
    @Enumerated(EnumType.STRING)
    private List<Muscle> muscles;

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
        this.kind = request.kind();
        this.date = request.date();
        this.title = request.title().strip();
        this.durationMinutes = request.durationMinutes();
        this.distanceKm = request.distanceKm();
        this.notes = request.notes() == null || request.notes().isBlank() ? null : request.notes().strip();
        this.muscles = request.muscles() == null ? null : request.muscles().stream().distinct().sorted().toList();
        this.exercises.clear();
        this.exercises.addAll(request.exercises());
    }

    UUID getPlanId() {
        return planId;
    }

    WorkoutKind getKind() {
        return kind;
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

    BigDecimal getDistanceKm() {
        return distanceKm;
    }

    String getNotes() {
        return notes;
    }

    List<Muscle> getMuscles() {
        return muscles;
    }

    List<WorkoutExercise> getExercises() {
        return exercises;
    }
}
