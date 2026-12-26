package com.lifedashboard.meal;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class MealPlanController {

    private final MealPlanService service;
    private final CurrentUser currentUser;

    MealPlanController(MealPlanService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/meal-plan")
    MealWeekResponse week(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return service.week(currentUser.id(), weekStart);
    }

    @DeleteMapping("/meal-plan")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void clearWeek(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        service.clearWeek(currentUser.id(), weekStart);
    }

    @PostMapping("/meal-plan/copy-previous-week")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void copyPreviousWeek(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        service.copyPreviousWeek(currentUser.id(), weekStart);
    }

    @GetMapping("/meal-plan/shopping-list")
    List<ShoppingItem> shoppingList(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return service.shoppingList(currentUser.id(), weekStart);
    }

    @PostMapping("/meal-plan/entries")
    @ResponseStatus(HttpStatus.CREATED)
    void create(@Valid @RequestBody MealEntryRequest request) {
        service.create(currentUser.id(), request);
    }

    @PutMapping("/meal-plan/entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@PathVariable UUID id, @Valid @RequestBody MealEntryRequest request) {
        service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/meal-plan/entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }

    @PutMapping("/nutrition-targets")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void saveTargets(@Valid @RequestBody Macros targets) {
        service.saveTargets(currentUser.id(), targets);
    }
}
