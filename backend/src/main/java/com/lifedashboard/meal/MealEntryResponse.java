package com.lifedashboard.meal;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** {@code macros} are for one serving, {@code total} for all of them. */
public record MealEntryResponse(UUID id, LocalDate date, MealType mealType, UUID recipeId, String name,
        BigDecimal servings, boolean eaten, Instant eatenAt, Macros macros, Macros total) {

    static MealEntryResponse of(MealEntry entry, Recipe recipe) {
        Macros macros = recipe != null ? recipe.getMacros() : entry.getMacros();
        return new MealEntryResponse(entry.getId(), entry.getDate(), entry.getMealType(), entry.getRecipeId(),
                recipe != null ? recipe.getName() : entry.getText(), entry.getServings(), entry.isEaten(),
                entry.getEatenAt(), macros, macros.times(entry.getServings()));
    }
}
