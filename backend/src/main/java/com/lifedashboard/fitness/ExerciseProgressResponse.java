package com.lifedashboard.fitness;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Every day an exercise was done, the oldest first. Names that differ only in case are one exercise. */
public record ExerciseProgressResponse(String name, List<Point> points) {

    /** {@code maxWeightKg} is null without added weight; the volume is sets x reps x weight (BR-FIT-3). */
    public record Point(LocalDate date, int sets, int reps, BigDecimal maxWeightKg, BigDecimal volume) {
    }
}
