package com.lifedashboard.challenge;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.habit.HabitService;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ChallengeService {

    private final ChallengeRepository repository;
    private final ChallengeRuleRepository rules;
    private final ChallengeChecks checks;
    private final HabitService habits;
    private final UserCalendars calendars;

    ChallengeService(ChallengeRepository repository, ChallengeRuleRepository rules, ChallengeChecks checks,
            HabitService habits, UserCalendars calendars) {
        this.repository = repository;
        this.rules = rules;
        this.checks = checks;
        this.habits = habits;
        this.calendars = calendars;
    }

    /** BR-CH-4: at most one, the last that was started. */
    public List<ChallengeResponse> list(UUID userId) {
        return describe(userId, repository.findFirstByUserIdOrderByCreatedAtDesc(userId).stream().toList());
    }

    /** BR-CH-4: takes the place of the one before it, which is deleted with its days. */
    @Transactional
    ChallengeResponse create(UUID userId, ChallengeRequest request) {
        repository.deleteAll(repository.findByUserId(userId));
        String description = request.description() == null || request.description().isBlank()
                ? null : request.description().strip();
        Challenge challenge = repository.save(new Challenge(userId, request.name().strip(), description,
                request.startDate(), request.durationDays(), request.strict()));
        int order = 0;
        for (ChallengeRequest.Rule rule : request.rules()) {
            rules.save(new ChallengeRule(challenge.getId(), rule.text().strip(), rule.habitKey(), order++));
        }
        return describe(userId, challenge);
    }

    /** BR-CH-4: the same challenge from today; the old one is deleted with its days. */
    @Transactional
    ChallengeResponse restart(UUID userId, UUID id) {
        Challenge old = find(userId, id);
        List<ChallengeRule> oldRules = rules.findByChallengeIdInOrderBySortOrder(List.of(id));
        repository.deleteAll(repository.findByUserId(userId));
        Challenge challenge = repository.save(old.restartOn(calendars.of(userId).today()));
        oldRules.forEach(rule -> rules.save(
                new ChallengeRule(challenge.getId(), rule.getText(), rule.getHabitKey(), rule.getSortOrder())));
        return describe(userId, challenge);
    }

    @Transactional
    ChallengeResponse abandon(UUID userId, UUID id) {
        Challenge challenge = find(userId, id);
        ChallengeStatus status = describe(userId, challenge).status();
        if (status != ChallengeStatus.ACTIVE && status != ChallengeStatus.UPCOMING) {
            throw closed();
        }
        challenge.abandonOn(calendars.of(userId).today());
        return describe(userId, challenge);
    }

    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    /** BR-CH-3. A rule that follows a habit ticks the habit too. */
    @Transactional
    void setKept(UUID userId, UUID id, UUID ruleId, LocalDate date, boolean kept) {
        Challenge challenge = find(userId, id);
        ChallengeRule rule = rules.findById(ruleId).filter(r -> r.getChallengeId().equals(id))
                .orElseThrow(ApiException::notFound);
        if (describe(userId, challenge).status() != ChallengeStatus.ACTIVE
                || !challenge.isOpenOn(date, calendars.of(userId).today())) {
            throw closed();
        }
        if (kept) {
            checks.add(ruleId, date);
        } else {
            checks.remove(ruleId, date);
        }
        if (rule.getHabitKey() != null) {
            habits.setDoneByKey(userId, rule.getHabitKey(), date, kept);
        }
    }

    private ChallengeResponse describe(UUID userId, Challenge challenge) {
        return describe(userId, List.of(challenge)).getFirst();
    }

    private List<ChallengeResponse> describe(UUID userId, List<Challenge> challenges) {
        if (challenges.isEmpty()) {
            return List.of();
        }
        LocalDate today = calendars.of(userId).today();
        Map<UUID, Set<LocalDate>> checked = checks.ofUser(userId);
        Map<String, Set<LocalDate>> habitDays = habits.doneDaysByKey(userId);
        Map<UUID, List<ChallengeRule>> rulesOf = rules
                .findByChallengeIdInOrderBySortOrder(challenges.stream().map(Challenge::getId).toList()).stream()
                .collect(Collectors.groupingBy(ChallengeRule::getChallengeId));
        return challenges.stream()
                .map(c -> describe(c, rulesOf.getOrDefault(c.getId(), List.of()), checked, habitDays, today)).toList();
    }

    private static ChallengeResponse describe(Challenge challenge, List<ChallengeRule> rules,
            Map<UUID, Set<LocalDate>> checked, Map<String, Set<LocalDate>> habitDays, LocalDate today) {
        List<ChallengeResponse.Rule> described = rules.stream().map(rule -> {
            Set<LocalDate> days = new TreeSet<>(checked.getOrDefault(rule.getId(), Set.of()));
            if (rule.getHabitKey() != null) {
                days.addAll(habitDays.getOrDefault(rule.getHabitKey(), Set.of()));
            }
            days.removeIf(day -> day.isBefore(challenge.getStartDate()) || day.isAfter(challenge.lastDay()));
            return new ChallengeResponse.Rule(rule.getId(), rule.getText(), rule.getHabitKey(), List.copyOf(days));
        }).toList();
        // BR-CH-1: a day counts when every rule was kept.
        Set<LocalDate> complete = new HashSet<>(described.getFirst().doneDates());
        described.forEach(rule -> complete.retainAll(rule.doneDates()));
        return new ChallengeResponse(challenge.getId(), challenge.getName(), challenge.getDescription(),
                challenge.getStartDate(), challenge.lastDay(), challenge.getDurationDays(), challenge.isStrict(),
                challenge.statusOn(today, complete), challenge.dayNumber(today), complete.size(), described);
    }

    private static ApiException closed() {
        return new ApiException(HttpStatus.CONFLICT, "challenge.closed", "This day of the challenge is closed");
    }

    private Challenge find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
