package com.lifedashboard.thought;


import com.lifedashboard.common.PageResponse;
import com.lifedashboard.common.error.ApiException;
import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ThoughtService {

    private static final int PAGE_SIZE = 20;

    private final ThoughtRepository repository;

    ThoughtService(ThoughtRepository repository) {
        this.repository = repository;
    }

    PageResponse<ThoughtResponse> search(UUID userId, String query, int page) {
        return PageResponse.of(repository.findByUserIdAndTextContainingIgnoreCaseOrderByDateDesc(userId,
                query.strip(), PageRequest.of(page, PAGE_SIZE)), ThoughtResponse::of);
    }

    public Optional<ThoughtResponse> find(UUID userId, LocalDate date) {
        return repository.findByUserIdAndDate(userId, date).map(ThoughtResponse::of);
    }

    /** BR-THT-1: one thought a day; saving replaces it, and a blank text removes it (empty result). */
    @Transactional
    Optional<ThoughtResponse> save(UUID userId, LocalDate date, String text) {
        Optional<DailyThought> existing = repository.findByUserIdAndDate(userId, date);
        String stripped = text.strip();
        if (stripped.isEmpty()) {
            existing.ifPresent(repository::delete);
            return Optional.empty();
        }
        DailyThought thought = existing.orElseGet(() -> repository.save(new DailyThought(userId, date, stripped)));
        thought.setText(stripped);
        return Optional.of(ThoughtResponse.of(thought));
    }

    @Transactional
    void delete(UUID userId, LocalDate date) {
        repository.delete(repository.findByUserIdAndDate(userId, date).orElseThrow(ApiException::notFound));
    }
}
