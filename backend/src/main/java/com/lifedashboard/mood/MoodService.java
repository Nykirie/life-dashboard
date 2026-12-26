package com.lifedashboard.mood;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class MoodService {

    private final MoodRepository repository;
    private final UserCalendars calendars;

    MoodService(MoodRepository repository, UserCalendars calendars) {
        this.repository = repository;
        this.calendars = calendars;
    }

    public List<MoodResponse> range(UUID userId, LocalDate from, LocalDate to) {
        return repository.findByUserIdAndDateBetweenOrderByDate(userId, from, to).stream()
                .map(MoodResponse::of).toList();
    }

    public Optional<MoodResponse> find(UUID userId, LocalDate date) {
        return repository.findByUserIdAndDate(userId, date).map(MoodResponse::of);
    }

    /** One entry a day; saving replaces it, and no ratings at all remove it (empty result). */
    @Transactional
    Optional<MoodResponse> save(UUID userId, LocalDate date, SaveMoodRequest request) {
        if (date.isAfter(calendars.of(userId).today())) {
            throw ApiException.badRequest("date.future.notAllowed", "The date is in the future");
        }
        Optional<MoodEntry> existing = repository.findByUserIdAndDate(userId, date);
        if (request.mood() == null && request.energy() == null) {
            existing.ifPresent(repository::delete);
            return Optional.empty();
        }
        MoodEntry entry = existing.orElseGet(() -> new MoodEntry(userId, date));
        entry.rate(request.mood(), request.energy());
        return Optional.of(MoodResponse.of(repository.save(entry)));
    }
}
