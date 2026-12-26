package com.lifedashboard.meal;

import java.time.LocalDate;
import java.util.List;

/** {@code targets} is null until they are set. */
public record MealWeekResponse(LocalDate weekStart, List<MealDayResponse> days, Macros targets) {
}
