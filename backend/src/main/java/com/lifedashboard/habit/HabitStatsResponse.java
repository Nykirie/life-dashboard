package com.lifedashboard.habit;


import java.time.LocalDate;
import java.util.List;

public record HabitStatsResponse(HabitResponse habit, int currentStreak, int longestStreak, Integer rate7,
        Integer rate30, Integer rate365, List<MonthRate> monthlyRates, List<Day> heatmap) {

    public record MonthRate(String month, Integer rate) {
    }

    public record Day(LocalDate date, boolean done) {
    }
}
