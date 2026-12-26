package com.lifedashboard.meal;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MealPlanService {

    private final MealEntryRepository entries;
    private final RecipeRepository recipes;
    private final NutritionTargetsRepository targets;
    private final UserCalendars calendars;

    MealPlanService(MealEntryRepository entries, RecipeRepository recipes, NutritionTargetsRepository targets,
            UserCalendars calendars) {
        this.entries = entries;
        this.recipes = recipes;
        this.targets = targets;
        this.calendars = calendars;
    }

    /** The week that contains the date. */
    MealWeekResponse week(UUID userId, LocalDate date) {
        LocalDate start = weekStart(userId, date);
        Map<UUID, Recipe> known = recipesOf(userId);
        Map<LocalDate, List<MealEntryResponse>> byDay = entriesOfWeek(userId, start).stream()
                .map(entry -> MealEntryResponse.of(entry, known.get(entry.getRecipeId())))
                .collect(Collectors.groupingBy(MealEntryResponse::date));
        List<MealDayResponse> days = start.datesUntil(start.plusDays(7))
                .map(day -> MealDayResponse.of(day, byDay.getOrDefault(day, List.of()))).toList();
        return new MealWeekResponse(start, days, targets(userId).orElse(null));
    }

    @Transactional
    void create(UUID userId, MealEntryRequest request) {
        write(userId, new MealEntry(userId), request);
    }

    @Transactional
    void save(UUID userId, UUID id, MealEntryRequest request) {
        write(userId, find(userId, id), request);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        entries.delete(find(userId, id));
    }

    /** BR-MEAL-2: adds to what is already planned. */
    @Transactional
    void copyPreviousWeek(UUID userId, LocalDate date) {
        entriesOfWeek(userId, weekStart(userId, date).minusWeeks(1))
                .forEach(entry -> entries.save(entry.copyTo(entry.getDate().plusWeeks(1))));
    }

    @Transactional
    void clearWeek(UUID userId, LocalDate date) {
        entries.deleteAll(entriesOfWeek(userId, weekStart(userId, date)));
    }

    /** BR-MEAL-3: equal lines are joined; amounts are not read. */
    List<ShoppingItem> shoppingList(UUID userId, LocalDate date) {
        Map<UUID, Recipe> known = recipesOf(userId);
        Map<String, ShoppingItem> items = new LinkedHashMap<>();
        for (MealEntry entry : entriesOfWeek(userId, weekStart(userId, date))) {
            Recipe recipe = known.get(entry.getRecipeId());
            if (recipe == null || recipe.getIngredients() == null) {
                continue;
            }
            recipe.getIngredients().lines().map(String::strip).filter(line -> !line.isEmpty())
                    .forEach(line -> items.merge(line.toLowerCase(), new ShoppingItem(line, 1),
                            (a, b) -> new ShoppingItem(a.text(), a.count() + 1)));
        }
        return List.copyOf(items.values());
    }

    public Optional<Macros> targets(UUID userId) {
        return targets.findByUserId(userId).map(NutritionTargets::getMacros);
    }

    /** No numbers at all remove the targets. */
    @Transactional
    void saveTargets(UUID userId, Macros macros) {
        Optional<NutritionTargets> existing = targets.findByUserId(userId);
        if (macros.equals(Macros.UNKNOWN)) {
            existing.ifPresent(targets::delete);
            return;
        }
        NutritionTargets saved = existing.orElseGet(() -> new NutritionTargets(userId));
        saved.setMacros(macros);
        targets.save(saved);
    }

    /** Sets the targets unless there are some already. Returns whether it did. */
    @Transactional
    public boolean importTargets(UUID userId, Macros macros) {
        if (targets.findByUserId(userId).isPresent()) {
            return false;
        }
        saveTargets(userId, macros);
        return true;
    }

    private void write(UUID userId, MealEntry entry, MealEntryRequest request) {
        if (request.recipeId() == null) {
            if (request.text() == null || request.text().isBlank()) {
                throw ApiException.badRequest("meal.what.required", "Choose a recipe or write what it is");
            }
        } else if (recipes.findByIdAndUserId(request.recipeId(), userId).isEmpty()) {
            throw ApiException.notFound();
        }
        entry.write(request);
        entries.save(entry);
    }

    private List<MealEntry> entriesOfWeek(UUID userId, LocalDate start) {
        return entries.findByUserIdAndDateBetweenOrderByCreatedAt(userId, start, start.plusDays(6));
    }

    private Map<UUID, Recipe> recipesOf(UUID userId) {
        Map<UUID, Recipe> known = new HashMap<>();
        recipes.findByUserId(userId).forEach(recipe -> known.put(recipe.getId(), recipe));
        return known;
    }

    private LocalDate weekStart(UUID userId, LocalDate date) {
        return calendars.of(userId).weekStart().startOfWeek(date);
    }

    private MealEntry find(UUID userId, UUID id) {
        return entries.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
