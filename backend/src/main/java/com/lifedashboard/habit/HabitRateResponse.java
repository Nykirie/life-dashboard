package com.lifedashboard.habit;

/** {@code rate} is a whole percent of {@code planned}, or null when nothing was planned. */
public record HabitRateResponse(HabitResponse habit, int done, int planned, Integer rate) {

    static HabitRateResponse of(Habit habit, HabitStats.Share share) {
        return new HabitRateResponse(HabitResponse.of(habit), share.done(), share.planned(), share.percent());
    }
}
