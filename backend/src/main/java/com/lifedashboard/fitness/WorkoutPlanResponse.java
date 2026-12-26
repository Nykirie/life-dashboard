package com.lifedashboard.fitness;

import java.util.List;
import java.util.UUID;

public record WorkoutPlanResponse(UUID id, String name, List<PlanExercise> exercises) {

    static WorkoutPlanResponse of(WorkoutPlan plan) {
        return new WorkoutPlanResponse(plan.getId(), plan.getName(), List.copyOf(plan.getExercises()));
    }
}
