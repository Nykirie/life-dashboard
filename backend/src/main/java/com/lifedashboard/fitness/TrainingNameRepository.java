package com.lifedashboard.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface TrainingNameRepository extends JpaRepository<TrainingName, UUID> {

    List<TrainingName> findByUserIdOrderByName(UUID userId);

    Optional<TrainingName> findByUserIdAndNameIgnoreCase(UUID userId, String name);

    Optional<TrainingName> findByUserIdAndTranslationIgnoreCase(UUID userId, String translation);
}
