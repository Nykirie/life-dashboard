package com.lifedashboard.fitness;

import com.lifedashboard.common.error.ApiException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
class TrainingProgramService {

    private static final String FIRST_NAME = "My program";

    private final TrainingProgramRepository repository;

    TrainingProgramService(TrainingProgramRepository repository) {
        this.repository = repository;
    }

    List<TrainingProgramResponse> list(UUID userId) {
        return repository.findByUserIdOrderByCreatedAt(userId).stream().map(TrainingProgramResponse::of).toList();
    }

    @Transactional
    TrainingProgramResponse create(UUID userId, TrainingProgramRequest request) {
        TrainingProgram program = new TrainingProgram(userId, request.name());
        program.write(request);
        return TrainingProgramResponse.of(repository.save(program));
    }

    @Transactional
    TrainingProgramResponse save(UUID userId, UUID id, TrainingProgramRequest request) {
        TrainingProgram program = find(userId, id);
        program.write(request);
        return TrainingProgramResponse.of(program);
    }

    /** Its training days go with it; workouts already done stay (BR-FIT-1). */
    @Transactional
    void delete(UUID userId, UUID id) {
        repository.delete(find(userId, id));
    }

    /** The program for a new training day; without a choice, the oldest one, which is made if there is none. */
    @Transactional
    UUID idFor(UUID userId, UUID chosen) {
        if (chosen != null) {
            return find(userId, chosen).getId();
        }
        return repository.findByUserIdOrderByCreatedAt(userId).stream().findFirst()
                .orElseGet(() -> repository.saveAndFlush(new TrainingProgram(userId, FIRST_NAME))).getId();
    }

    private TrainingProgram find(UUID userId, UUID id) {
        return repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
    }
}
