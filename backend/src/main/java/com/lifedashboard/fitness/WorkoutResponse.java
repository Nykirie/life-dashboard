package com.lifedashboard.fitness;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record WorkoutResponse(UUID id, WorkoutKind kind, LocalDate date, String title, UUID planId,
        Integer durationMinutes, BigDecimal distanceKm, String notes, List<Muscle> muscles,
        List<WorkoutExercise> exercises) {

    static WorkoutResponse of(Workout workout) {
        return new WorkoutResponse(workout.getId(), workout.getKind(), workout.getDate(), workout.getTitle(),
                workout.getPlanId(), workout.getDurationMinutes(), workout.getDistanceKm(), workout.getNotes(),
                workout.getMuscles(), List.copyOf(workout.getExercises()));
    }
}
