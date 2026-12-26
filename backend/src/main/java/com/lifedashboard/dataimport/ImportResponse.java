package com.lifedashboard.dataimport;

/** {@code skipped} counts the records that were already there. */
public record ImportResponse(int goals, int visionSections, int workoutPlans, int stretches, int recipes,
        boolean nutritionTargets, int skipped) {
}
