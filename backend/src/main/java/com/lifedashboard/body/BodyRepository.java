package com.lifedashboard.body;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface BodyRepository extends JpaRepository<BodyDay, UUID> {

    Optional<BodyDay> findByUserIdAndDate(UUID userId, LocalDate date);

    List<BodyDay> findByUserIdAndDateBetweenOrderByDate(UUID userId, LocalDate from, LocalDate to);
}
