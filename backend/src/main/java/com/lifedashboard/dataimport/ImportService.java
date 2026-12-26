package com.lifedashboard.dataimport;

import com.lifedashboard.fitness.StretchService;
import com.lifedashboard.fitness.WorkoutPlanService;
import com.lifedashboard.goal.GoalImport;
import com.lifedashboard.goal.GoalService;
import com.lifedashboard.meal.MealPlanService;
import com.lifedashboard.meal.RecipeService;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ImportService {

    private final GoalService goals;
    private final WorkoutPlanService workoutPlans;
    private final StretchService stretches;
    private final RecipeService recipes;
    private final MealPlanService meals;

    ImportService(GoalService goals, WorkoutPlanService workoutPlans,
            StretchService stretches, RecipeService recipes, MealPlanService meals) {
        this.goals = goals;
        this.workoutPlans = workoutPlans;
        this.stretches = stretches;
        this.recipes = recipes;
        this.meals = meals;
    }

    /** All or nothing: one bad record leaves the data as it was. */
    @Transactional
    ImportResponse run(UUID userId, ImportRequest request) {
        List<GoalImport> allGoals = Stream.concat(request.goals().stream(),
                request.visionSections().stream().map(VisionSectionImport::toGoal)).toList();
        int addedGoals = goals.importNew(userId, allGoals);
        int addedPlans = workoutPlans.importNew(userId, request.workoutPlans());
        int addedStretches = stretches.importNew(userId, request.stretches());
        int addedRecipes = recipes.importNew(userId, request.recipes());
        boolean hasTargets = request.nutritionTargets() != null;
        boolean addedTargets = hasTargets && meals.importTargets(userId, request.nutritionTargets());
        int total = allGoals.size() + request.workoutPlans().size()
                + request.stretches().size() + request.recipes().size() + (hasTargets ? 1 : 0);
        int added = addedGoals + addedPlans + addedStretches + addedRecipes + (addedTargets ? 1 : 0);
        return new ImportResponse(addedGoals, addedPlans, addedStretches, addedRecipes, addedTargets,
                total - added);
    }
}
