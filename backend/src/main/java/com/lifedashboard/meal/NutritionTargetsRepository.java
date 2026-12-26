package com.lifedashboard.meal;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface NutritionTargetsRepository extends JpaRepository<NutritionTargets, UUID> {

    Optional<NutritionTargets> findByUserId(UUID userId);
}
