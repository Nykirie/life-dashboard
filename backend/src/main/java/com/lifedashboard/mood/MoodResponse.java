package com.lifedashboard.mood;

import java.time.LocalDate;

public record MoodResponse(LocalDate date, Integer mood, Integer energy) {

    static MoodResponse of(MoodEntry entry) {
        return new MoodResponse(entry.getDate(), entry.getMood(), entry.getEnergy());
    }
}
