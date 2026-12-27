package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The user's own list of exercises to choose from (BR-FIT-11). */
@Service
@Transactional(readOnly = true)
public class ExerciseService {

    private final ExerciseRepository repository;
    private final TrainingNameService names;
    private final ExerciseMusclesService muscles;

    ExerciseService(ExerciseRepository repository, TrainingNameService names, ExerciseMusclesService muscles) {
        this.repository = repository;
        this.names = names;
        this.muscles = muscles;
    }

    List<ExerciseResponse> list(UUID userId) {
        return repository.findByUserIdOrderByName(userId).stream().map(Exercise::toResponse).toList();
    }

    @Transactional
    ExerciseResponse create(UUID userId, ExerciseRequest request) {
        String name = names.nameOf(userId, request.name(), request.translation());
        if (repository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new ApiException(HttpStatus.CONFLICT, "exercise.taken", "Exercise already in the list");
        }
        muscles.save(userId, new ExerciseMusclesDto(name, request.muscles()));
        return repository.saveAndFlush(new Exercise(userId, name, request)).toResponse();
    }

    /** Only from the list: programs and workouts with it stay as they are. */
    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound));
    }

    /** Adds the exercises that are not in the list, without changing muscles chosen before. Returns how many. */
    @Transactional
    public int importNew(UUID userId, List<ExerciseImport> exercises) {
        int added = 0;
        for (ExerciseImport data : exercises) {
            String name = names.nameOf(userId, data.nameBg(), data.nameEn());
            if (!repository.existsByUserIdAndNameIgnoreCase(userId, name)) {
                muscles.saveIfNew(userId, new ExerciseMusclesDto(name, data.muscles()));
                repository.saveAndFlush(new Exercise(userId, name, data.toRequest()));
                added++;
            }
        }
        return added;
    }
}
