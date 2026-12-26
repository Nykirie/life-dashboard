package com.lifedashboard.habit;


import java.time.LocalDate;
import java.util.List;

/**
 * The year heatmap. {@code planned} counts the active daily habits plus the weekly habits done that day,
 * so a weekly habit adds to a day but never makes one look missed.
 */
public record HabitYearResponse(int year, List<Day> days, int totalDone, int perfectDays, int activeDays) {

    public record Day(LocalDate date, int done, int planned) {
    }
}
