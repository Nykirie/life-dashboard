package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class WorkoutPlanService {

    private final WorkoutPlanRepository repository;
    private final TrainingProgramService programs;

    WorkoutPlanService(WorkoutPlanRepository repository, TrainingProgramService programs) {
        this.repository = repository;
        this.programs = programs;
    }

    List<WorkoutPlanResponse> list(UUID userId) {
        return repository.findByUserIdOrderBySortOrder(userId).stream().map(WorkoutPlanResponse::of).toList();
    }

    @Transactional
    WorkoutPlanResponse create(UUID userId, WorkoutPlanRequest request) {
        return add(userId, request, nextOrder(repository.findByUserIdOrderBySortOrder(userId)));
    }

    @Transactional
    WorkoutPlanResponse save(UUID userId, UUID id, WorkoutPlanRequest request) {
        WorkoutPlan plan = find(userId, id);
        plan.write(request);
        return WorkoutPlanResponse.of(plan);
    }

    /** Workouts already done stay; they only lose the link to the plan. */
    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    /** Adds the plans whose name is not there yet. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<WorkoutPlanRequest> plans) {
        List<WorkoutPlan> existing = repository.findByUserIdOrderBySortOrder(userId);
        Set<String> names = new HashSet<>();
        existing.forEach(plan -> names.add(plan.getName().toLowerCase()));
        int first = nextOrder(existing);
        int added = 0;
        for (WorkoutPlanRequest plan : plans) {
            if (names.add(plan.name().strip().toLowerCase())) {
                add(userId, plan, first + added++);
            }
        }
        return added;
    }

    private WorkoutPlanResponse add(UUID userId, WorkoutPlanRequest request, int sortOrder) {
        WorkoutPlan plan = new WorkoutPlan(userId, programs.idFor(userId, request.programId()), sortOrder);
        plan.write(request);
        return WorkoutPlanResponse.of(repository.save(plan));
    }

    private static int nextOrder(List<WorkoutPlan> plans) {
        return plans.stream().mapToInt(WorkoutPlan::getSortOrder).max().orElse(-1) + 1;
    }

    private WorkoutPlan find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
