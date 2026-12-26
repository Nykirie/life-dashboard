package com.lifedashboard.meal;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface RecipeRepository extends JpaRepository<Recipe, UUID> {

    Optional<Recipe> findByIdAndUserId(UUID id, UUID userId);

    List<Recipe> findByUserId(UUID userId);
}
