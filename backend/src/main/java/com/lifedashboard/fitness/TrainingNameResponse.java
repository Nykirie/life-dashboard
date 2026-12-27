package com.lifedashboard.fitness;

record TrainingNameResponse(String name, String translation) {

    static TrainingNameResponse of(TrainingName name) {
        return new TrainingNameResponse(name.getName(), name.getTranslation());
    }
}
