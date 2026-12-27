package com.lifedashboard.fitness;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface WorkoutRepository extends JpaRepository<Workout, UUID> {

    Optional<Workout> findByIdAndUserId(UUID id, UUID userId);

    boolean existsByUserIdAndDate(UUID userId, LocalDate date);

    boolean existsByUserIdAndDateAndKind(UUID userId, LocalDate date, WorkoutKind kind);

    @EntityGraph(attributePaths = "exercises")
    List<Workout> findByUserIdAndDateBetweenOrderByDateDescCreatedAtDesc(UUID userId, LocalDate from, LocalDate to);

    @EntityGraph(attributePaths = "exercises")
    List<Workout> findByUserIdOrderByDateAscCreatedAtAsc(UUID userId);
}
