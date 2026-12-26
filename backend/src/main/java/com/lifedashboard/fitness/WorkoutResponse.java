package com.lifedashboard.fitness;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record WorkoutResponse(UUID id, LocalDate date, String title, UUID planId, Integer durationMinutes,
        String notes, List<WorkoutExercise> exercises) {

    static WorkoutResponse of(Workout workout) {
        return new WorkoutResponse(workout.getId(), workout.getDate(), workout.getTitle(), workout.getPlanId(),
                workout.getDurationMinutes(), workout.getNotes(), List.copyOf(workout.getExercises()));
    }
}
