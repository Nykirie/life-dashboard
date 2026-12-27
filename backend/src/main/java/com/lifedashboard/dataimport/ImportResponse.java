package com.lifedashboard.dataimport;

/** {@code skipped} counts the records that were already there. */
public record ImportResponse(int goals, int workoutPlans, int trainingSlots, int trainingNames, int exercises,
        int stretches, int recipes, boolean nutritionTargets, int skipped) {
}
