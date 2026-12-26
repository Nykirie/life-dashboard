package com.lifedashboard.habit;

/** {@code rate} is a whole percent, or null when nothing was planned. */
public record HabitRateResponse(HabitResponse habit, Integer rate) {
}
