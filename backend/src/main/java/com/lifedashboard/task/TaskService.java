package com.lifedashboard.task;

import com.lifedashboard.category.CategoryKind;
import com.lifedashboard.category.CategoryService;
import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.MeResponse;
import com.lifedashboard.user.UserService;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TaskService {

    /** Guards against unbounded range queries; a month view needs at most ~42 days. */
    private static final long MAX_RANGE_DAYS = 400;

    private static final Sort LIST_ORDER = Sort.by("plannedDate", "startTime", "sortOrder", "createdAt");

    private final TaskRepository repository;
    private final CategoryService categories;
    private final UserService users;
    private final Clock clock;

    TaskService(TaskRepository repository, CategoryService categories, UserService users, Clock clock) {
        this.repository = repository;
        this.categories = categories;
        this.users = users;
        this.clock = clock;
    }

    public List<TaskResponse> range(UUID userId, LocalDate from, LocalDate to, List<Horizon> horizons,
            List<TaskStatus> statuses, List<UUID> categoryIds) {
        if (to.isBefore(from) || ChronoUnit.DAYS.between(from, to) > MAX_RANGE_DAYS) {
            throw ApiException.badRequest("task.range.invalid", "Invalid date range");
        }
        return repository.findAll(TaskSpecifications.inRange(userId, from, to, horizons, statuses, categoryIds),
                LIST_ORDER).stream().map(TaskResponse::of).toList();
    }

    List<TaskResponse> inbox(UUID userId) {
        return repository.findByUserIdAndHorizonOrderBySortOrderAscCreatedAtAsc(userId, Horizon.NONE).stream()
                .map(TaskResponse::of).toList();
    }

    public List<TaskResponse> overdue(UUID userId, LocalDate date) {
        LocalDate today = date != null ? date : today(users.get(userId));
        return repository.findOverdue(userId, today, today.minusDays(7), today.minusMonths(1)).stream()
                .map(TaskResponse::of).toList();
    }

    List<TaskResponse> events(UUID userId, LocalDate from) {
        LocalDate start = from != null ? from : today(users.get(userId));
        return repository.findEvents(userId, start).stream().map(TaskResponse::of).toList();
    }

    /** Tasks finished on the given days (inclusive), as days in the user's time zone. */
    public long countCompleted(UUID userId, LocalDate from, LocalDate to) {
        ZoneId zone = ZoneId.of(users.get(userId).timeZone());
        return repository.countCompleted(userId, from.atStartOfDay(zone).toInstant(),
                to.plusDays(1).atStartOfDay(zone).toInstant());
    }

    TaskResponse get(UUID userId, UUID id) {
        return TaskResponse.of(find(userId, id));
    }

    @Transactional
    TaskResponse create(UUID userId, CreateTaskRequest request) {
        MeResponse me = users.get(userId);
        Task task = new Task(userId, request.title().strip(), request.horizon(),
                resolveDate(request.horizon(), request.plannedDate(), me), repository.maxSortOrder(userId) + 1);
        task.setNotes(request.notes());
        task.setPriority(request.priority());
        task.setEstimatedMinutes(request.estimatedMinutes());
        task.setCategoryId(checkedCategory(userId, request.categoryId()));
        if (request.horizon() == Horizon.DAY) {
            task.setStartTime(request.startTime());
        }
        task.changeStatus(request.status() != null ? request.status() : TaskStatus.TODO, Instant.now(clock));
        return TaskResponse.of(repository.save(task));
    }

    @Transactional
    TaskResponse update(UUID userId, UUID id, UpdateTaskRequest patch) {
        Task task = find(userId, id);
        MeResponse me = users.get(userId);

        if (patch.has("title")) {
            if (patch.getTitle() == null || patch.getTitle().isBlank()) {
                throw invalid("task.title.required");
            }
            task.setTitle(patch.getTitle().strip());
        }
        if (patch.has("notes")) {
            task.setNotes(patch.getNotes());
        }
        if (patch.has("priority")) {
            task.setPriority(patch.getPriority());
        }
        if (patch.has("estimatedMinutes")) {
            task.setEstimatedMinutes(patch.getEstimatedMinutes());
        }
        if (patch.has("categoryId")) {
            task.setCategoryId(checkedCategory(userId, patch.getCategoryId()));
        }
        if (patch.has("horizon") || patch.has("plannedDate")) {
            Horizon horizon = patch.has("horizon") ? patch.getHorizon() : task.getHorizon();
            if (horizon == null) {
                throw invalid("task.horizon.required");
            }
            LocalDate date = patch.has("plannedDate") ? patch.getPlannedDate() : task.getPlannedDate();
            task.schedule(horizon, resolveDate(horizon, date, me));
        }
        if (patch.has("startTime")) {
            task.setStartTime(task.getHorizon() == Horizon.DAY ? patch.getStartTime() : null);
        }
        if (patch.has("status")) {
            if (patch.getStatus() == null) {
                throw invalid("task.status.required");
            }
            task.changeStatus(patch.getStatus(), Instant.now(clock));
        }
        return TaskResponse.of(task);
    }

    /** BR-TASK-4. */
    @Transactional
    TaskResponse moveToToday(UUID userId, UUID id) {
        Task task = find(userId, id);
        task.schedule(Horizon.DAY, today(users.get(userId)));
        return TaskResponse.of(task);
    }

    @Transactional
    TaskResponse duplicate(UUID userId, UUID id) {
        Task source = find(userId, id);
        Task copy = new Task(userId, source.getTitle(), source.getHorizon(), source.getPlannedDate(),
                repository.maxSortOrder(userId) + 1);
        copy.setNotes(source.getNotes());
        copy.setStartTime(source.getStartTime());
        copy.setPriority(source.getPriority());
        copy.setEstimatedMinutes(source.getEstimatedMinutes());
        copy.setCategoryId(source.getCategoryId());
        return TaskResponse.of(repository.save(copy));
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    @Transactional
    void reorder(UUID userId, List<UUID> ids) {
        List<Task> owned = repository.findByIdInAndUserId(ids, userId);
        if (new HashSet<>(ids).size() != ids.size() || owned.size() != ids.size()) {
            throw ApiException.notFound();
        }
        Map<UUID, Task> byId = new HashMap<>();
        owned.forEach(t -> byId.put(t.getId(), t));
        for (int i = 0; i < ids.size(); i++) {
            byId.get(ids.get(i)).setSortOrder(i + 1);
        }
    }

    private Task find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }

    private LocalDate today(MeResponse me) {
        return LocalDate.now(clock.withZone(ZoneId.of(me.timeZone())));
    }

    private LocalDate resolveDate(Horizon horizon, LocalDate date, MeResponse me) {
        if (horizon == Horizon.NONE) {
            return null;
        }
        if (date == null) {
            throw invalid("task.plannedDate.required");
        }
        return TaskSchedule.normalize(horizon, date, me.weekStart());
    }

    /** The category must be a TASK category of this user; a foreign or missing one is reported alike. */
    private UUID checkedCategory(UUID userId, UUID categoryId) {
        if (categoryId != null && !categories.existsFor(userId, categoryId, CategoryKind.TASK)) {
            throw invalid("task.category.invalid");
        }
        return categoryId;
    }

    private static ApiException invalid(String code) {
        return new ApiException(HttpStatus.BAD_REQUEST, code, "Invalid task");
    }
}
