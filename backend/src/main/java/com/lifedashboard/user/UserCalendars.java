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
        User user = users.findById(userId).orElseThrow(ApiException::notFound);
        return new UserCalendar(LocalDate.now(clock.withZone(ZoneId.of(user.getTimeZone()))), user.getWeekStart());
    }
}
