package com.lifedashboard.task;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.domain.Specification;

final class TaskSpecifications {

    private TaskSpecifications() {
    }

    /** Tasks of one user whose planned date is in the range, narrowed by the optional filters. */
    static Specification<Task> inRange(UUID userId, LocalDate from, LocalDate to, List<Horizon> horizons,
            List<TaskStatus> statuses, List<UUID> categoryIds) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("userId"), userId));
            predicates.add(cb.between(root.get("plannedDate"), from, to));
            if (horizons != null && !horizons.isEmpty()) {
                predicates.add(root.get("horizon").in(horizons));
            }
            if (statuses != null && !statuses.isEmpty()) {
                predicates.add(root.get("status").in(statuses));
            }
            if (categoryIds != null && !categoryIds.isEmpty()) {
                predicates.add(root.get("categoryId").in(categoryIds));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
    }
}
