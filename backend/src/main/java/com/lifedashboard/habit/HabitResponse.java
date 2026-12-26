package com.lifedashboard.habit;


import java.time.LocalDate;
import java.util.UUID;

/** {@code name} is null for a starter habit that was not renamed; the client translates {@code systemKey}. */
public record HabitResponse(UUID id, String systemKey, String name, String icon, String color,
        HabitFrequency frequency, Integer weeklyTarget, LocalDate startDate, LocalDate archivedAt, int sortOrder) {

    static HabitResponse of(Habit habit) {
        return new HabitResponse(habit.getId(), habit.getSystemKey(), habit.getName(), habit.getIcon(),
                habit.getColor(), habit.getFrequency(), habit.getWeeklyTarget(), habit.getStartDate(),
                habit.getArchivedAt(), habit.getSortOrder());
    }
}
