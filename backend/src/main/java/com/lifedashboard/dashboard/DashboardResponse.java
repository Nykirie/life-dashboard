package com.lifedashboard.dashboard;


import com.lifedashboard.habit.HabitTodayResponse;
import com.lifedashboard.task.TaskResponse;
import java.time.LocalDate;
import java.util.List;

/** Everything the home screen shows for one day; {@code thought} is null until one is written. */
public record DashboardResponse(LocalDate date, List<TaskResponse> overdue, List<TaskResponse> today,
        List<TaskResponse> thisWeek, List<TaskResponse> thisMonth, List<HabitTodayResponse> habits,
        HabitProgress habitProgress, String thought, List<MonthDot> monthDots) {

    /** Daily habits only; weekly ones have their own counter (BR-HAB-7). */
    public record HabitProgress(long done, long total) {
    }

    /** The colours of the categories planned on a day; uncategorised tasks use a neutral one. */
    public record MonthDot(LocalDate date, List<String> categoryColors) {
    }
}
