package com.lifedashboard.category;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, UUID> {

    Optional<Category> findByIdAndUserId(UUID id, UUID userId);

    List<Category> findByUserIdOrderByKindAscSortOrderAscCreatedAtAsc(UUID userId);

    List<Category> findByUserIdAndKindOrderBySortOrderAscCreatedAtAsc(UUID userId, CategoryKind kind);

    List<Category> findByIdInAndUserIdAndKind(Collection<UUID> ids, UUID userId, CategoryKind kind);

    long countByUserIdAndKind(UUID userId, CategoryKind kind);

    boolean existsByIdAndUserIdAndKind(UUID id, UUID userId, CategoryKind kind);
}
