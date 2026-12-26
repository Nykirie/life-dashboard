package com.lifedashboard.meal;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Something planned or eaten: a recipe, or a text with its own macros for one serving. */
@Entity
@Table(name = "meal_plan_entries")
class MealEntry extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "plan_date", nullable = false)
    private LocalDate date;

    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false)
    private MealType mealType;

    @Column(name = "recipe_id")
    private UUID recipeId;

    @Column(name = "custom_text")
    private String text;

    @Column(nullable = false)
    private BigDecimal servings;

    @Column(nullable = false)
    private boolean eaten;

    @Embedded
    private Macros macros;

    protected MealEntry() {
    }

    MealEntry(UUID userId) {
        this.userId = userId;
    }

    void write(MealEntryRequest request) {
        this.date = request.date();
        this.mealType = request.mealType();
        this.recipeId = request.recipeId();
        this.text = request.recipeId() == null ? request.text().strip() : null;
        this.macros = request.recipeId() == null ? Macros.orUnknown(request.macros()) : Macros.UNKNOWN;
        this.servings = request.servings();
        this.eaten = request.eaten();
    }

    /** The same meal on another day, not eaten yet. */
    MealEntry copyTo(LocalDate day) {
        MealEntry copy = new MealEntry(userId);
        copy.date = day;
        copy.mealType = mealType;
        copy.recipeId = recipeId;
        copy.text = text;
        copy.macros = macros;
        copy.servings = servings;
        return copy;
    }

    void detachFrom(Recipe recipe) {
        this.recipeId = null;
        this.text = recipe.getName();
        this.macros = recipe.getMacros();
    }

    LocalDate getDate() {
        return date;
    }

    MealType getMealType() {
        return mealType;
    }

    UUID getRecipeId() {
        return recipeId;
    }

    String getText() {
        return text;
    }

    BigDecimal getServings() {
        return servings;
    }

    boolean isEaten() {
        return eaten;
    }

    Macros getMacros() {
        return Macros.orUnknown(macros);
    }
}
