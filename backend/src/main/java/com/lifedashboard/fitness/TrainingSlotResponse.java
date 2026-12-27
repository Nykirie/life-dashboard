package com.lifedashboard.fitness;

import java.time.DayOfWeek;
import java.util.List;
import java.util.UUID;

public record TrainingSlotResponse(UUID id, TrainingItem item, boolean regular, List<DayOfWeek> weekdays) {

    static TrainingSlotResponse of(TrainingSlot slot) {
        return new TrainingSlotResponse(slot.getId(), slot.getItem(), slot.isRegular(),
                slot.getWeekdays().stream().sorted().toList());
    }
}
