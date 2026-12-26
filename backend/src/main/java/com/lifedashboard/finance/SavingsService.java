package com.lifedashboard.finance;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class SavingsService {

    private final SavingsGoalRepository goals;
    private final SavingsEntryRepository entries;
    private final MoneyRules rules;
    private final UserCalendars calendars;

    SavingsService(SavingsGoalRepository goals, SavingsEntryRepository entries, MoneyRules rules,
            UserCalendars calendars) {
        this.goals = goals;
        this.entries = entries;
        this.rules = rules;
        this.calendars = calendars;
    }

    List<SavingsGoalResponse> list(UUID userId) {
        LocalDate today = calendars.of(userId).today();
        List<SavingsGoal> owned = goals.findByUserIdOrderByCreatedAtAsc(userId);
        Map<UUID, List<SavingsEntry>> byGoal = entries
                .findByGoalIdInOrderByDateDescCreatedAtDesc(owned.stream().map(SavingsGoal::getId).toList()).stream()
                .collect(Collectors.groupingBy(SavingsEntry::getGoalId));
        return owned.stream()
                .map(goal -> SavingsGoalResponse.of(goal, byGoal.getOrDefault(goal.getId(), List.of()), today)).toList();
    }

    @Transactional
    SavingsGoalResponse create(UUID userId, SavingsGoalRequest request) {
        SavingsGoal goal = new SavingsGoal(userId);
        goal.write(request);
        return respond(userId, goals.save(goal));
    }

    @Transactional
    SavingsGoalResponse save(UUID userId, UUID id, SavingsGoalRequest request) {
        SavingsGoal goal = find(userId, id);
        goal.write(request);
        return respond(userId, goal);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        goals.delete(find(userId, id));
    }

    @Transactional
    SavingsGoalResponse add(UUID userId, UUID id, SavingsEntryRequest request) {
        SavingsGoal goal = find(userId, id);
        rules.requireNotFuture(userId, request.date());
        if (request.amount().signum() == 0) {
            throw ApiException.badRequest("savings.amount.zero", "The amount must not be zero");
        }
        entries.saveAndFlush(new SavingsEntry(id, request.amount(), request.date()));
        return requireNotNegative(respond(userId, goal));
    }

    @Transactional
    SavingsGoalResponse removeEntry(UUID userId, UUID id, UUID entryId) {
        SavingsGoal goal = find(userId, id);
        entries.delete(entries.findByIdAndGoalId(entryId, id).orElseThrow(ApiException::notFound));
        entries.flush();
        return requireNotNegative(respond(userId, goal));
    }

    /** Throwing undoes the change that took out more than there was. */
    private static SavingsGoalResponse requireNotNegative(SavingsGoalResponse goal) {
        if (goal.progress().saved().signum() < 0) {
            throw ApiException.badRequest("savings.belowZero", "There is less money in the goal");
        }
        return goal;
    }

    private SavingsGoalResponse respond(UUID userId, SavingsGoal goal) {
        return SavingsGoalResponse.of(goal, entries.findByGoalIdInOrderByDateDescCreatedAtDesc(List.of(goal.getId())),
                calendars.of(userId).today());
    }

    private SavingsGoal find(UUID userId, UUID id) {
        return goals.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
