package com.lifedashboard.user;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public record MeResponse(UUID id, String email, String displayName, String locale, String timeZone,
        WeekStart weekStart, String currency, boolean showChallenges, boolean showVisionBoard,
        boolean editPastDays, BigDecimal heightCm, List<String> enabledModules) {

    /** The challenges and the vision board are off until the user switches them on. */
    static MeResponse of(User user, List<String> modules) {
        List<String> enabledModules = modules.stream()
                .filter(m -> user.isShowChallenges() || !m.equals("challenges"))
                .filter(m -> user.isShowVisionBoard() || !m.equals("vision"))
                .toList();
        return new MeResponse(user.getId(), user.getEmail(), user.getDisplayName(), user.getLocale(),
                user.getTimeZone(), user.getWeekStart(), user.getCurrency(),
                user.isShowChallenges(), user.isShowVisionBoard(), user.isEditPastDays(), user.getHeightCm(),
                enabledModules);
    }
}
