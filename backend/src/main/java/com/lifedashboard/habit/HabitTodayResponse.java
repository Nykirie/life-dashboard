package com.lifedashboard.habit;


/** A habit on the home screen; {@code weekCount} is only set for weekly habits (BR-HAB-7). */
public record HabitTodayResponse(HabitResponse habit, boolean done, int currentStreak, Integer weekCount) {
}
