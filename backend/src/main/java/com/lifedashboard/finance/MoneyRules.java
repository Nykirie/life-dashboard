package com.lifedashboard.finance;

import com.lifedashboard.category.CategoryService;
import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.UserCalendars;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.stereotype.Component;

/** Checks shared by everything that writes money down. */
@Component
class MoneyRules {

    private final CategoryService categories;
    private final UserCalendars calendars;

    MoneyRules(CategoryService categories, UserCalendars calendars) {
        this.categories = categories;
        this.calendars = calendars;
    }

    void requireNotFuture(UUID userId, LocalDate date) {
        if (date.isAfter(calendars.of(userId).today())) {
            throw ApiException.badRequest("money.date.future", "The date is in the future");
        }
    }

    /** BR-FIN-3: income has income categories and an expense has expense ones. */
    void requireCategory(UUID userId, UUID categoryId, TransactionType type) {
        if (categoryId != null && !categories.existsFor(userId, categoryId, type.categoryKind())) {
            throw ApiException.badRequest("money.category.invalid", "The category does not fit the type");
        }
    }
}
