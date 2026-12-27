package com.lifedashboard.user;

import com.lifedashboard.common.error.ApiException;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
import org.springframework.stereotype.Component;

@Component
public class UserCalendars {

    private final UserRepository users;
    private final Clock clock;

    UserCalendars(UserRepository users, Clock clock) {
        this.users = users;
        this.clock = clock;
    }

    public UserCalendar of(UUID userId) {
        User user = load(userId);
        return new UserCalendar(todayOf(user), user.getWeekStart());
    }

    /** BR-GEN-5 and BR-GEN-6: never a future day, and a past one only when the user allows it. */
    public void requireEditable(UUID userId, LocalDate date) {
        if (date.isAfter(of(userId).today())) {
            throw ApiException.badRequest("date.future.notAllowed", "The date is in the future");
        }
        if (isLockedPast(userId, date)) {
            throw ApiException.badRequest("date.past.notAllowed", "Past days are locked in the settings");
        }
    }

    public boolean isLockedPast(UUID userId, LocalDate date) {
        User user = load(userId);
        return !user.isEditPastDays() && date.isBefore(todayOf(user));
    }

    private LocalDate todayOf(User user) {
        return LocalDate.now(clock.withZone(ZoneId.of(user.getTimeZone())));
    }

    private User load(UUID userId) {
        return users.findById(userId).orElseThrow(ApiException::notFound);
    }
}
