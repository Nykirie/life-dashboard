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
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/** A training day of the program, repeated every week. */
@Entity
@Table(name = "workout_plans")
class WorkoutPlan extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    @ElementCollection
    @CollectionTable(name = "workout_plan_exercises", joinColumns = @JoinColumn(name = "plan_id"))
    @OrderColumn(name = "position")
    private List<PlanExercise> exercises = new ArrayList<>();

    /** Empty when the day has no fixed place in the week. */
    @ElementCollection
    @CollectionTable(name = "workout_plan_weekdays", joinColumns = @JoinColumn(name = "plan_id"))
    @Column(name = "weekday", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<DayOfWeek> weekdays = new HashSet<>();

    protected WorkoutPlan() {
    }

    WorkoutPlan(UUID userId, int sortOrder) {
        this.userId = userId;
        this.sortOrder = sortOrder;
    }

    void write(WorkoutPlanRequest request) {
        this.name = request.name().strip();
        this.exercises.clear();
        this.exercises.addAll(request.exercises());
        this.weekdays.retainAll(request.weekdays());
        this.weekdays.addAll(request.weekdays());
    }

    String getName() {
        return name;
    }

    int getSortOrder() {
        return sortOrder;
    }

    List<PlanExercise> getExercises() {
        return exercises;
    }

    Set<DayOfWeek> getWeekdays() {
        return weekdays;
    }
}
