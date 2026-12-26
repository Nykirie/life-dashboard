package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

/**
 * BR-FIN-7: what is left of the month after the bills and the savings, spread over the days that remain.
 * {@code today} is what can still be spent today and {@code month} until the end of the month; both can be
 * negative.
 */
public record CanSpend(BigDecimal today, BigDecimal month, BigDecimal perDay, BigDecimal spentToday, int daysLeft) {

    /**
     * @param income      received this month, and the regular income still to come
     * @param committed   expenses so far, unpaid bills and savings, both put aside and planned
     * @param spentToday  part of the expenses, without bills
     */
    static CanSpend of(BigDecimal income, BigDecimal committed, BigDecimal spentToday, LocalDate date) {
        int daysLeft = date.lengthOfMonth() - date.getDayOfMonth() + 1;
        BigDecimal month = income.subtract(committed);
        BigDecimal perDay = month.add(spentToday).divide(BigDecimal.valueOf(daysLeft), 2, RoundingMode.FLOOR);
        return new CanSpend(perDay.subtract(spentToday), month, perDay, spentToday, daysLeft);
    }
}
