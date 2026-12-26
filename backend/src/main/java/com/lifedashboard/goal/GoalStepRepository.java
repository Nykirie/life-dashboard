package com.lifedashboard.goal;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

interface GoalStepRepository extends JpaRepository<GoalStep, UUID> {

    List<GoalStep> findByGoalIdInOrderBySortOrderAscCreatedAtAsc(Collection<UUID> goalIds);

    @Query("""
            select s from GoalStep s join Goal g on g.id = s.goalId
            where s.id = :id and g.userId = :userId
            """)
    Optional<GoalStep> findOwned(UUID id, UUID userId);
}
