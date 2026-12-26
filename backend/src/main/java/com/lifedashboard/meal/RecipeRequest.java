package com.lifedashboard.meal;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;

/** The whole recipe, for creating, saving and importing. Only web links are accepted. */
public record RecipeRequest(
        @NotBlank @Size(max = 150) String name,
        @Size(max = 500) @Pattern(regexp = "|https?://.+", flags = Pattern.Flag.CASE_INSENSITIVE) String url,
        @Min(1) @Max(1440) Integer cookingMinutes,
        Difficulty difficulty,
        @Valid Macros macros,
        @Size(max = 10000) String ingredients,
        @Size(max = 20000) String instructions,
        UUID imageFileId) {
}
