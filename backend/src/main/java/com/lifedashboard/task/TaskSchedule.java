package com.lifedashboard.task;

import com.lifedashboard.user.WeekStart;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;

/** Pure date rules for tasks (BR-TASK-1, BR-TASK-3). */
final class TaskSchedule {

    private TaskSchedule() {
    }

    static DayOfWeek firstDayOfWeek(WeekStart weekStart) {
        return weekStart == WeekStart.SUNDAY ? DayOfWeek.SUNDAY : DayOfWeek.MONDAY;
    }

    /** BR-TASK-1: the stored date is the day, the first day of the week, the 1st of the month, or null. */
    static LocalDate normalize(Horizon horizon, LocalDate date, WeekStart weekStart) {
        return switch (horizon) {
            case NONE -> null;
            case DAY -> date;
            case WEEK -> date.with(TemporalAdjusters.previousOrSame(firstDayOfWeek(weekStart)));
            case MONTH -> date.withDayOfMonth(1);
        };
    }

    /** BR-TASK-3: a task is overdue once its day, week or month is over and it is not done. */
    static boolean isOverdue(Horizon horizon, LocalDate plannedDate, TaskStatus status, LocalDate today) {
        if (status == TaskStatus.DONE || plannedDate == null) {
            return false;
        }
        return switch (horizon) {
            case DAY -> plannedDate.isBefore(today);
            case WEEK -> !plannedDate.plusDays(7).isAfter(today);
            case MONTH -> !plannedDate.plusMonths(1).isAfter(today);
            case NONE -> false;
        };
    }
}
