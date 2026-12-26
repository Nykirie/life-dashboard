package com.lifedashboard.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface StretchRepository extends JpaRepository<Stretch, UUID> {

    Optional<Stretch> findByIdAndUserId(UUID id, UUID userId);

    @EntityGraph(attributePaths = "areas")
    List<Stretch> findByUserId(UUID userId);
}
