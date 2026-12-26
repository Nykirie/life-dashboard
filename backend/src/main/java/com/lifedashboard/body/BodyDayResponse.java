package com.lifedashboard.body;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BodyDayResponse(LocalDate date, int waterMl, BigDecimal sleepHours, int stretchMinutes) {

    static BodyDayResponse of(BodyDay day) {
        return new BodyDayResponse(day.getDate(), day.getWaterMl(), day.getSleepHours(), day.getStretchMinutes());
    }
}
