package com.lifedashboard.vision;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface VisionItemRepository extends JpaRepository<VisionItem, UUID> {

    List<VisionItem> findBySectionIdInOrderBySortOrderAscCreatedAtAsc(Collection<UUID> sectionIds);

    @Query("""
            select i from VisionItem i join VisionSection s on s.id = i.sectionId
            where i.id = :id and s.userId = :userId
            """)
    Optional<VisionItem> findOwned(UUID id, UUID userId);
}
