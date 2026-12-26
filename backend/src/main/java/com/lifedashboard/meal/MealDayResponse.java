package com.lifedashboard.meal;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;

/** One day of the plan with its sums: of everything, and of what was eaten (BR-MEAL-1). */
public record MealDayResponse(LocalDate date, List<MealEntryResponse> entries, Macros planned, Macros eaten) {

    static MealDayResponse of(LocalDate date, List<MealEntryResponse> entries) {
        return new MealDayResponse(date, entries, sum(entries.stream()),
                sum(entries.stream().filter(MealEntryResponse::eaten)));
    }

    private static Macros sum(Stream<MealEntryResponse> entries) {
        return entries.map(MealEntryResponse::total).reduce(Macros.ZERO, Macros::plus);
    }
}
