package com.lifedashboard.finance;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

interface SavingsEntryRepository extends JpaRepository<SavingsEntry, UUID> {

    List<SavingsEntry> findByGoalIdInOrderByDateDescCreatedAtDesc(Collection<UUID> goalIds);

    Optional<SavingsEntry> findByIdAndGoalId(UUID id, UUID goalId);
}
