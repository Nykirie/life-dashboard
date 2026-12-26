package com.lifedashboard.meal;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;

/** The macros are for one serving. */
@Entity
@Table(name = "recipes")
class Recipe extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false)
    private String name;

    private String url;

    @Column(name = "cooking_minutes")
    private Integer cookingMinutes;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;

    @Embedded
    private Macros macros;

    /** One a line. */
    private String ingredients;

    private String instructions;

    @Column(name = "image_file_id")
    private UUID imageFileId;

    protected Recipe() {
    }

    Recipe(UUID userId) {
        this.userId = userId;
    }

    void write(RecipeRequest request) {
        this.name = request.name().strip();
        this.url = blankToNull(request.url());
        this.cookingMinutes = request.cookingMinutes();
        this.difficulty = request.difficulty();
        this.macros = Macros.orUnknown(request.macros());
        this.ingredients = blankToNull(request.ingredients());
        this.instructions = blankToNull(request.instructions());
        this.imageFileId = request.imageFileId();
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    String getName() {
        return name;
    }

    String getUrl() {
        return url;
    }

    Integer getCookingMinutes() {
        return cookingMinutes;
    }

    Difficulty getDifficulty() {
        return difficulty;
    }

    Macros getMacros() {
        return Macros.orUnknown(macros);
    }

    String getIngredients() {
        return ingredients;
    }

    String getInstructions() {
        return instructions;
    }

    UUID getImageFileId() {
        return imageFileId;
    }
}
