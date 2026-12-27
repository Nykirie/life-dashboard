package com.lifedashboard.fitness;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class ExerciseMusclesService {

    private final ExerciseMusclesRepository repository;

    ExerciseMusclesService(ExerciseMusclesRepository repository) {
        this.repository = repository;
    }

    List<ExerciseMusclesDto> list(UUID userId) {
        return repository.findByUserIdOrderByName(userId).stream().map(ExerciseMusclesDto::of).toList();
    }

    @Transactional
    ExerciseMusclesDto save(UUID userId, ExerciseMusclesDto request) {
        String name = request.name().strip();
        ExerciseMuscles exercise = repository.findByUserIdAndNameIgnoreCase(userId, name)
                .orElseGet(() -> new ExerciseMuscles(userId, name));
        exercise.choose(Set.copyOf(request.muscles()));
        return ExerciseMusclesDto.of(repository.save(exercise));
    }

    /** What the user has chosen for the name before stays. */
    @Transactional
    void saveIfNew(UUID userId, ExerciseMusclesDto request) {
        if (repository.findByUserIdAndNameIgnoreCase(userId, request.name()).isEmpty()) {
            save(userId, request);
        }
    }
}
