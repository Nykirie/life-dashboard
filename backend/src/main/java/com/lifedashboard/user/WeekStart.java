package com.lifedashboard.user;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

public enum WeekStart {
    MONDAY,
    SUNDAY;

    /** The first day of the week that contains the date (BR-GEN-3). */
    public LocalDate startOfWeek(LocalDate date) {
        return date.with(TemporalAdjusters.previousOrSame(this == SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY));
    }
}
