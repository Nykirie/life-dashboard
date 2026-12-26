package com.lifedashboard.habit;


import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface HabitRepository extends JpaRepository<Habit, UUID> {

    Optional<Habit> findByIdAndUserId(UUID id, UUID userId);

    List<Habit> findByUserIdOrderBySortOrderAscCreatedAtAsc(UUID userId);

    List<Habit> findByUserIdAndArchivedAtIsNullOrderBySortOrderAscCreatedAtAsc(UUID userId);

    boolean existsByUserId(UUID userId);

    List<Habit> findByUserIdAndSystemKeyAndArchivedAtIsNull(UUID userId, String systemKey);
}
