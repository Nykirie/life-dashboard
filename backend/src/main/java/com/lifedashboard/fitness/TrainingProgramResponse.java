package com.lifedashboard.fitness;

import java.util.UUID;

record TrainingProgramResponse(UUID id, String name, String notes, boolean enabled) {

    static TrainingProgramResponse of(TrainingProgram program) {
        return new TrainingProgramResponse(program.getId(), program.getName(), program.getNotes(),
                program.isEnabled());
    }
}
