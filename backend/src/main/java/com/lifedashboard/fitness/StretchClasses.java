package com.lifedashboard.fitness;

import java.time.LocalDate;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Lets the body tracker know about stretching that was logged as a workout. */
@Component
public class StretchClasses {

    private final WorkoutRepository repository;

    StretchClasses(WorkoutRepository repository) {
        this.repository = repository;
    }

    public boolean attended(UUID userId, LocalDate date) {
        return repository.existsByUserIdAndDateAndKind(userId, date, WorkoutKind.STRETCH);
    }
}
