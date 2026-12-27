package com.lifedashboard.fitness;

import java.time.LocalDate;
import java.util.List;

record TrainingDayResponse(LocalDate date, List<TrainingItem> items) {

    static TrainingDayResponse of(TrainingDay day) {
        return new TrainingDayResponse(day.getDate(), List.copyOf(day.getItems()));
    }
}
