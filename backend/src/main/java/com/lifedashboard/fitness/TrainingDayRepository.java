package com.lifedashboard.fitness;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

interface TrainingDayRepository extends JpaRepository<TrainingDay, UUID> {

    Optional<TrainingDay> findByUserIdAndDate(UUID userId, LocalDate date);

    @EntityGraph(attributePaths = "items")
    List<TrainingDay> findByUserIdAndDateBetweenOrderByDate(UUID userId, LocalDate from, LocalDate to);
}
