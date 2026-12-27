package com.lifedashboard.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface ExerciseMusclesRepository extends JpaRepository<ExerciseMuscles, UUID> {

    @EntityGraph(attributePaths = "muscles")
    List<ExerciseMuscles> findByUserIdOrderByName(UUID userId);

    Optional<ExerciseMuscles> findByUserIdAndNameIgnoreCase(UUID userId, String name);
}
