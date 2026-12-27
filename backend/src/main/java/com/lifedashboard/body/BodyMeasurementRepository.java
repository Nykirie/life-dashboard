package com.lifedashboard.body;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface BodyMeasurementRepository extends JpaRepository<BodyMeasurement, UUID> {

    Optional<BodyMeasurement> findByUserIdAndDate(UUID userId, LocalDate date);

    List<BodyMeasurement> findByUserIdOrderByDate(UUID userId);
}
