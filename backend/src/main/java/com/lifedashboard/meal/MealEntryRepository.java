package com.lifedashboard.meal;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface MealEntryRepository extends JpaRepository<MealEntry, UUID> {

    Optional<MealEntry> findByIdAndUserId(UUID id, UUID userId);

    List<MealEntry> findByRecipeId(UUID recipeId);

    List<MealEntry> findByUserIdAndDateBetweenOrderByCreatedAt(UUID userId, LocalDate from, LocalDate to);
}
