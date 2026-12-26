package com.lifedashboard.dataimport;

import com.lifedashboard.fitness.StretchService;
import com.lifedashboard.fitness.WorkoutPlanService;
import com.lifedashboard.goal.GoalService;
import com.lifedashboard.meal.MealPlanService;
import com.lifedashboard.meal.RecipeService;
import com.lifedashboard.vision.VisionService;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ImportService {

    private final GoalService goals;
    private final VisionService vision;
    private final WorkoutPlanService workoutPlans;
    private final StretchService stretches;
    private final RecipeService recipes;
    private final MealPlanService meals;

    ImportService(GoalService goals, VisionService vision, WorkoutPlanService workoutPlans,
            StretchService stretches, RecipeService recipes, MealPlanService meals) {
        this.goals = goals;
        this.vision = vision;
        this.workoutPlans = workoutPlans;
        this.stretches = stretches;
        this.recipes = recipes;
        this.meals = meals;
    }

    /** All or nothing: one bad record leaves the data as it was. */
    @Transactional
    ImportResponse run(UUID userId, ImportRequest request) {
        int addedGoals = goals.importNew(userId, request.goals());
        int addedSections = vision.importNew(userId, request.visionSections());
        int addedPlans = workoutPlans.importNew(userId, request.workoutPlans());
        int addedStretches = stretches.importNew(userId, request.stretches());
        int addedRecipes = recipes.importNew(userId, request.recipes());
        boolean hasTargets = request.nutritionTargets() != null;
        boolean addedTargets = hasTargets && meals.importTargets(userId, request.nutritionTargets());
        int total = request.goals().size() + request.visionSections().size() + request.workoutPlans().size()
                + request.stretches().size() + request.recipes().size() + (hasTargets ? 1 : 0);
        int added = addedGoals + addedSections + addedPlans + addedStretches + addedRecipes + (addedTargets ? 1 : 0);
        return new ImportResponse(addedGoals, addedSections, addedPlans, addedStretches, addedRecipes, addedTargets,
                total - added);
    }
}
