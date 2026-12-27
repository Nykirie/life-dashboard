package com.lifedashboard.fitness;

import java.time.DayOfWeek;
import java.util.List;
import java.util.UUID;

public record WorkoutPlanResponse(UUID id, UUID programId, String name, List<PlanExercise> exercises,
        List<DayOfWeek> weekdays) {

    static WorkoutPlanResponse of(WorkoutPlan plan) {
        return new WorkoutPlanResponse(plan.getId(), plan.getProgramId(), plan.getName(),
                List.copyOf(plan.getExercises()),
                plan.getWeekdays().stream().sorted().toList());
    }
}
