package com.lifedashboard.vision;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface VisionSectionRepository extends JpaRepository<VisionSection, UUID> {

    Optional<VisionSection> findByIdAndUserId(UUID id, UUID userId);

    List<VisionSection> findByUserIdOrderBySortOrderAscCreatedAtAsc(UUID userId);
}
