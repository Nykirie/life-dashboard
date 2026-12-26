package com.lifedashboard.meal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** With a recipe the text and the macros are ignored. The macros are for one serving. */
public record MealEntryRequest(
        @NotNull LocalDate date,
        @NotNull MealType mealType,
        UUID recipeId,
        @Size(max = 200) String text,
        @NotNull @DecimalMin("0.25") @DecimalMax("20") BigDecimal servings,
        boolean eaten,
        @Valid Macros macros) {
}
