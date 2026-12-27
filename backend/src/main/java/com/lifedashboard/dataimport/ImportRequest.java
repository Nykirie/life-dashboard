package com.lifedashboard.dataimport;

import com.lifedashboard.fitness.ExerciseImport;
import com.lifedashboard.fitness.StretchRequest;
import com.lifedashboard.fitness.TrainingNameRequest;
import com.lifedashboard.fitness.TrainingSlotRequest;
import com.lifedashboard.fitness.WorkoutPlanRequest;
import com.lifedashboard.goal.GoalImport;
import com.lifedashboard.meal.Macros;
import com.lifedashboard.meal.RecipeRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Data brought from another tool, such as Notion. Each part is optional. */
public record ImportRequest(
        @Size(max = 500) List<@NotNull @Valid GoalImport> goals,
        @Size(max = 100) List<@NotNull @Valid VisionSectionImport> visionSections,
        @Size(max = 50) List<@NotNull @Valid WorkoutPlanRequest> workoutPlans,
        @Size(max = 100) List<@NotNull @Valid TrainingSlotRequest> trainingSlots,
        @Size(max = 500) List<@NotNull @Valid TrainingNameRequest> trainingNames,
        @Size(max = 500) List<@NotNull @Valid ExerciseImport> exercises,
        @Size(max = 500) List<@NotNull @Valid StretchRequest> stretches,
        @Size(max = 500) List<@NotNull @Valid RecipeRequest> recipes,
        @Valid Macros nutritionTargets) {

    public ImportRequest {
        goals = goals == null ? List.of() : goals;
        visionSections = visionSections == null ? List.of() : visionSections;
        workoutPlans = workoutPlans == null ? List.of() : workoutPlans;
        trainingSlots = trainingSlots == null ? List.of() : trainingSlots;
        trainingNames = trainingNames == null ? List.of() : trainingNames;
        exercises = exercises == null ? List.of() : exercises;
        stretches = stretches == null ? List.of() : stretches;
        recipes = recipes == null ? List.of() : recipes;
    }
}
