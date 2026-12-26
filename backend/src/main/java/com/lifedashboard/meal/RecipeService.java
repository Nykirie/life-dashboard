package com.lifedashboard.meal;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.file.FileService;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class RecipeService {

    private final RecipeRepository repository;
    private final MealEntryRepository entries;
    private final FileService files;

    RecipeService(RecipeRepository repository, MealEntryRepository entries, FileService files) {
        this.repository = repository;
        this.entries = entries;
        this.files = files;
    }

    List<RecipeResponse> list(UUID userId) {
        return repository.findByUserId(userId).stream().map(RecipeResponse::of)
                .sorted(Comparator.comparing(RecipeResponse::name, String.CASE_INSENSITIVE_ORDER)).toList();
    }

    @Transactional
    RecipeResponse create(UUID userId, RecipeRequest request) {
        files.requireOwned(userId, request.imageFileId());
        Recipe recipe = new Recipe(userId);
        recipe.write(request);
        return RecipeResponse.of(repository.save(recipe));
    }

    @Transactional
    RecipeResponse save(UUID userId, UUID id, RecipeRequest request) {
        Recipe recipe = find(userId, id);
        files.requireOwned(userId, request.imageFileId());
        UUID oldImage = recipe.getImageFileId();
        recipe.write(request);
        files.release(oldImage, request.imageFileId());
        return RecipeResponse.of(recipe);
    }

    /** Meals planned with it keep its name and macros (BR-MEAL-4). */
    @Transactional
    void delete(UUID userId, UUID id) {
        Recipe recipe = find(userId, id);
        entries.findByRecipeId(id).forEach(entry -> entry.detachFrom(recipe));
        entries.flush();
        repository.delete(recipe);
        files.release(recipe.getImageFileId(), null);
    }

    /** Adds the recipes whose name is not there yet. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<RecipeRequest> recipes) {
        Set<String> names = new HashSet<>();
        repository.findByUserId(userId).forEach(recipe -> names.add(recipe.getName().toLowerCase()));
        int added = 0;
        for (RecipeRequest recipe : recipes) {
            if (names.add(recipe.name().strip().toLowerCase())) {
                create(userId, recipe);
                added++;
            }
        }
        return added;
    }

    private Recipe find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
