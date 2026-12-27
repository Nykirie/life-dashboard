package com.lifedashboard.fitness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface TrainingProgramRepository extends JpaRepository<TrainingProgram, UUID> {

    Optional<TrainingProgram> findByIdAndUserId(UUID id, UUID userId);

    List<TrainingProgram> findByUserIdOrderByCreatedAt(UUID userId);
}
