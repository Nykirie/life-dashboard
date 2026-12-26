package com.lifedashboard.habit;


import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Rates are whole percents, or null when nothing was planned. */
public record HabitMonthResponse(String month, List<Row> habits, List<Week> weeks, Integer overallRate) {

    public record Row(HabitResponse habit, List<LocalDate> doneDates, int currentStreak, int longestStreak,
            int done, int planned, Integer monthRate) {
    }

    /** A week of the month, cut to the days inside the month. */
    public record Week(LocalDate start, LocalDate end, Map<UUID, Integer> rates) {
    }
}
