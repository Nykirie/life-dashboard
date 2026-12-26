package com.lifedashboard.review;

import com.lifedashboard.habit.HabitRateResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** {@code previousFocus} is what the week before set out to do; empty when nothing was written. */
public record ReviewResponse(LocalDate weekStart, ReviewText text, String previousFocus, Summary summary) {

    /** Averages are over the days that have a value, and null when there are none. */
    public record Summary(List<HabitRateResponse> habitRates, long tasksDone, Double averageMood,
            Double averageEnergy, int workouts, int stretchMinutes, Double averageWaterLiters,
            Double averageSleepHours, BigDecimal spent, int noSpendDays) {
    }
}
