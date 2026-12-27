package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TrainingNameService {

    private final TrainingNameRepository repository;

    TrainingNameService(TrainingNameRepository repository) {
        this.repository = repository;
    }

    List<TrainingNameResponse> list(UUID userId) {
        return repository.findByUserIdOrderByName(userId).stream().map(TrainingNameResponse::of).toList();
    }

    /** Two names never share a translation, or the one written with it could not be told apart. */
    @Transactional
    void save(UUID userId, TrainingNameRequest request) {
        String name = request.name().strip();
        String translation = request.translation().strip();
        if (translation.isEmpty()) {
            repository.findByUserIdAndNameIgnoreCase(userId, name).ifPresent(repository::delete);
            return;
        }
        if (isTaken(userId, name, translation)) {
            throw new ApiException(HttpStatus.CONFLICT, "trainingName.taken", "Translation already in use");
        }
        TrainingName saved = repository.findByUserIdAndNameIgnoreCase(userId, name)
                .orElseGet(() -> new TrainingName(userId, name));
        saved.translate(translation);
        repository.saveAndFlush(saved);
    }

    /** Adds the names that have no translation yet, without those whose translation is taken. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<TrainingNameRequest> requests) {
        int added = 0;
        for (TrainingNameRequest request : requests) {
            String name = request.name().strip();
            if (repository.findByUserIdAndNameIgnoreCase(userId, name).isEmpty()
                    && !isTaken(userId, name, request.translation().strip())) {
                save(userId, request);
                added++;
            }
        }
        return added;
    }

    /**
     * The name under which something with either of these two is already known, so that it keeps its progress.
     * Otherwise it is the first one, and the second, if there is one, becomes its translation.
     */
    @Transactional
    String nameOf(UUID userId, String first, String second) {
        String name = first.strip();
        String translation = second == null ? "" : second.strip();
        return Stream.of(translation, name).filter(known -> !known.isEmpty())
                .flatMap(known -> repository.findByUserIdAndTranslationIgnoreCase(userId, known)
                        .or(() -> repository.findByUserIdAndNameIgnoreCase(userId, known)).stream())
                .map(TrainingName::getName).findFirst()
                .orElseGet(() -> {
                    save(userId, new TrainingNameRequest(name, translation));
                    return name;
                });
    }

    private boolean isTaken(UUID userId, String name, String translation) {
        return repository.findByUserIdAndTranslationIgnoreCase(userId, translation)
                .filter(other -> !other.getName().equalsIgnoreCase(name)).isPresent();
    }
}
