package com.lifedashboard.task;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface TaskRepository extends JpaRepository<Task, UUID>, JpaSpecificationExecutor<Task> {

    Optional<Task> findByIdAndUserId(UUID id, UUID userId);

    List<Task> findByIdInAndUserId(Collection<UUID> ids, UUID userId);

    List<Task> findByUserIdAndHorizonOrderBySortOrderAscCreatedAtAsc(UUID userId, Horizon horizon);

    @Query("""
            select count(t) from Task t
            where t.userId = :userId and t.status = com.lifedashboard.task.TaskStatus.DONE
              and t.completedAt >= :from and t.completedAt < :to
            """)
    long countCompleted(@Param("userId") UUID userId, @Param("from") Instant from, @Param("to") Instant to);

    @Query("select coalesce(max(t.sortOrder), 0) from Task t where t.userId = :userId")
    int maxSortOrder(@Param("userId") UUID userId);

    /** BR-TASK-3; the cutoffs are computed by the caller from today's date. */
    @Query("""
            select t from Task t
            where t.userId = :userId and t.status <> com.lifedashboard.task.TaskStatus.DONE
              and ((t.horizon = com.lifedashboard.task.Horizon.DAY and t.plannedDate < :today)
                or (t.horizon = com.lifedashboard.task.Horizon.WEEK and t.plannedDate <= :weekCutoff)
                or (t.horizon = com.lifedashboard.task.Horizon.MONTH and t.plannedDate <= :monthCutoff))
            order by t.plannedDate, t.sortOrder, t.createdAt
            """)
    List<Task> findOverdue(@Param("userId") UUID userId, @Param("today") LocalDate today,
            @Param("weekCutoff") LocalDate weekCutoff, @Param("monthCutoff") LocalDate monthCutoff);

    @Query("""
            select t from Task t
            where t.userId = :userId and t.plannedDate >= :from
              and exists (select 1 from com.lifedashboard.category.Category c where c.id = t.categoryId and c.event = true)
            order by t.plannedDate, t.startTime, t.createdAt
            """)
    List<Task> findEvents(@Param("userId") UUID userId, @Param("from") LocalDate from);
}
