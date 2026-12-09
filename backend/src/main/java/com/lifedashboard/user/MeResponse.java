package com.lifedashboard.user;

import java.util.List;
import java.util.UUID;

public record MeResponse(UUID id, String email, String displayName, String locale, String timeZone,
        WeekStart weekStart, String currency, List<String> enabledModules) {

    static MeResponse of(User user, List<String> enabledModules) {
        return new MeResponse(user.getId(), user.getEmail(), user.getDisplayName(), user.getLocale(),
                user.getTimeZone(), user.getWeekStart(), user.getCurrency(), enabledModules);
    }
}
