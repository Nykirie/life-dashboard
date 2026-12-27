package com.lifedashboard.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface TrainingSlotRepository extends JpaRepository<TrainingSlot, UUID> {

    Optional<TrainingSlot> findByIdAndUserId(UUID id, UUID userId);

    @EntityGraph(attributePaths = "weekdays")
    List<TrainingSlot> findByUserIdOrderByCreatedAt(UUID userId);
}
