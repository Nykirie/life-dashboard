package com.lifedashboard.dashboard;


import com.lifedashboard.body.BodyDayResponse;
import com.lifedashboard.challenge.ChallengeResponse;
import com.lifedashboard.finance.MoneyTodayResponse;
import com.lifedashboard.habit.HabitTodayResponse;
import com.lifedashboard.mood.MoodResponse;
import com.lifedashboard.task.TaskResponse;
import java.time.LocalDate;
import java.util.List;

/** Everything the home screen shows for one day; {@code thought}, {@code mood} and {@code body} are null until
 * entered. {@code challenges} are the running ones. */
public record DashboardResponse(LocalDate date, List<TaskResponse> overdue, List<TaskResponse> today,
        List<TaskResponse> thisWeek, List<TaskResponse> thisMonth, List<HabitTodayResponse> habits,
        HabitProgress habitProgress, String thought, MoodResponse mood,
        BodyDayResponse body, boolean workedOut, List<ChallengeResponse> challenges, MoneyTodayResponse money,
        List<MonthDot> monthDots) {

    /** Daily habits only; weekly ones have their own counter (BR-HAB-7). */
    public record HabitProgress(long done, long total) {
    }

    /** The colours of the categories planned on a day; uncategorised tasks use a neutral one. */
    public record MonthDot(LocalDate date, List<String> categoryColors) {
    }
}
