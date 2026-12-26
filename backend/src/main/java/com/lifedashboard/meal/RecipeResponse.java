package com.lifedashboard.meal;

import java.util.UUID;

public record RecipeResponse(UUID id, String name, String url, Integer cookingMinutes, Difficulty difficulty,
        Macros macros, String ingredients, String instructions, UUID imageFileId) {

    static RecipeResponse of(Recipe recipe) {
        return new RecipeResponse(recipe.getId(), recipe.getName(), recipe.getUrl(), recipe.getCookingMinutes(),
                recipe.getDifficulty(), recipe.getMacros(), recipe.getIngredients(), recipe.getInstructions(),
                recipe.getImageFileId());
    }
}
