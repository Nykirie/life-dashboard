package com.lifedashboard.goal;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.file.FileService;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeMap;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class GoalService {

    /** Active goals first, the nearest date on top; then completed ones, the latest on top. */
    private static final Comparator<Goal> DISPLAY_ORDER = Comparator
            .comparing(Goal::getCompletedAt, Comparator.nullsFirst(Comparator.reverseOrder()))
            .thenComparing(Goal::getTargetDate, Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(Goal::getSortOrder);

    private final GoalRepository repository;
    private final FileService files;
    private final UserCalendars calendars;

    GoalService(GoalRepository repository, FileService files, UserCalendars calendars) {
        this.repository = repository;
        this.files = files;
        this.calendars = calendars;
    }

    List<GoalResponse> list(UUID userId) {
        return repository.findByUserId(userId).stream().sorted(DISPLAY_ORDER).map(GoalResponse::of).toList();
    }

    /** Goals completed on the given days (inclusive), in the order they were completed. */
    public List<GoalResponse> completedBetween(UUID userId, LocalDate from, LocalDate to) {
        return repository.findByUserIdAndCompletedAtBetweenOrderByCompletedAt(userId, from, to).stream()
                .map(GoalResponse::of).toList();
    }

    @Transactional
    GoalResponse create(UUID userId, GoalRequest request) {
        files.requireOwned(userId, request.imageFileId());
        Goal goal = new Goal(userId, nextOrder(repository.findByUserId(userId)));
        apply(goal, request);
        return GoalResponse.of(repository.save(goal));
    }

    @Transactional
    GoalResponse save(UUID userId, UUID id, GoalRequest request) {
        Goal goal = find(userId, id);
        files.requireOwned(userId, request.imageFileId());
        UUID oldImage = goal.getImageFileId();
        apply(goal, request);
        files.release(oldImage, request.imageFileId());
        return GoalResponse.of(goal);
    }

    @Transactional
    GoalResponse complete(UUID userId, UUID id) {
        Goal goal = find(userId, id);
        if (goal.getCompletedAt() == null) {
            goal.setCompletedAt(calendars.of(userId).today());
        }
        return GoalResponse.of(goal);
    }

    @Transactional
    GoalResponse reopen(UUID userId, UUID id) {
        Goal goal = find(userId, id);
        goal.setCompletedAt(null);
        return GoalResponse.of(goal);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        Goal goal = find(userId, id);
        repository.delete(goal);
        files.release(goal.getImageFileId(), null);
    }

    /** Adds the goals whose title is not there yet, so importing a file twice changes nothing. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<GoalImport> goals) {
        LocalDate today = calendars.of(userId).today();
        List<Goal> existing = repository.findByUserId(userId);
        Set<String> titles = new HashSet<>();
        existing.forEach(goal -> titles.add(goal.getTitle().toLowerCase()));
        int first = nextOrder(existing);
        int added = 0;
        for (GoalImport source : goals) {
            if (source.completedAt() != null && source.completedAt().isAfter(today)) {
                throw ApiException.badRequest("date.future.notAllowed", "completedAt is in the future");
            }
            String title = source.title().strip();
            if (titles.add(title.toLowerCase())) {
                Goal goal = new Goal(userId, first + added++);
                goal.setDetails(title, blankToNull(source.description()), source.targetDate(), clean(source.tags()));
                goal.setCompletedAt(source.completedAt());
                repository.save(goal);
            }
        }
        return added;
    }

    private static void apply(Goal goal, GoalRequest request) {
        goal.setDetails(request.title().strip(), blankToNull(request.description()), request.targetDate(),
                clean(request.tags()));
        goal.setImageFileId(request.imageFileId());
    }

    /** Trims tags and keeps one of those that differ only in case. */
    private static Collection<String> clean(List<String> tags) {
        var unique = new TreeMap<String, String>(String.CASE_INSENSITIVE_ORDER);
        if (tags != null) {
            tags.forEach(tag -> unique.putIfAbsent(tag.strip(), tag.strip()));
        }
        return unique.values();
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    private static int nextOrder(List<Goal> goals) {
        return goals.stream().mapToInt(Goal::getSortOrder).max().orElse(-1) + 1;
    }

    private Goal find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
