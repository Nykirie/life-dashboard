package com.lifedashboard.goal;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface GoalRepository extends JpaRepository<Goal, UUID> {

    Optional<Goal> findByIdAndUserId(UUID id, UUID userId);

    @EntityGraph(attributePaths = "tags")
    List<Goal> findByUserId(UUID userId);

    @EntityGraph(attributePaths = "tags")
    List<Goal> findByUserIdAndCompletedAtBetweenOrderByCompletedAt(UUID userId, LocalDate from, LocalDate to);
}
