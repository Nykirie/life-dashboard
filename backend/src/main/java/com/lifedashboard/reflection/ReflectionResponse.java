package com.lifedashboard.reflection;

import com.lifedashboard.goal.GoalResponse;
import com.lifedashboard.habit.HabitResponse;
import java.util.List;

/** The text of a month (empty when not written yet) next to what the other modules know about it. */
public record ReflectionResponse(String month, ReflectionText text, Summary summary) {

    /** Averages are null when no day was rated. */
    public record Summary(List<HabitRate> habitRates, long tasksDone, List<GoalResponse> goalsCompleted,
            Double averageMood, Double averageEnergy) {
    }

    /** {@code rate} is a whole percent, or null when nothing was planned. */
    public record HabitRate(HabitResponse habit, Integer rate) {
    }
}
