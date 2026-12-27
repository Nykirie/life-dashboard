package com.lifedashboard.fitness;

import java.util.UUID;

record ExerciseResponse(UUID id, String name, Muscle mainMuscle, Equipment equipment, int sets, int reps,
        ExerciseUnit unit, String howTo, String howToEn) {
}
