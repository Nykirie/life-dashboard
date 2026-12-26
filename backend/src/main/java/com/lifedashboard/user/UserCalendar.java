package com.lifedashboard.user;

import java.time.LocalDate;

/** Today's date in the user's time zone (BR-GEN-2) and the day their week starts on (BR-GEN-3). */
public record UserCalendar(LocalDate today, WeekStart weekStart) {
}
