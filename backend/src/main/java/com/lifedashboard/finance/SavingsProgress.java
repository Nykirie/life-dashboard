package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Stream;

/** How far a goal is and when it will be reached (BR-FIN-8). */
record SavingsProgress(BigDecimal saved, BigDecimal savedThisMonth, BigDecimal remaining, BigDecimal leftThisMonth,
        YearMonth finish, BigDecimal neededPerMonth) {

    /** {@code finish} is null without a monthly amount, {@code neededPerMonth} without a future target date. */
    static SavingsProgress of(SavingsGoal goal, List<SavingsEntry> entries, LocalDate today) {
        YearMonth month = YearMonth.from(today);
        BigDecimal saved = sum(entries.stream());
        BigDecimal thisMonth = sum(entries.stream().filter(e -> YearMonth.from(e.getDate()).equals(month)));
        BigDecimal remaining = goal.getTargetAmount().subtract(saved).max(BigDecimal.ZERO);
        BigDecimal monthly = goal.getMonthlyAmount();
        BigDecimal leftThisMonth = monthly == null ? BigDecimal.ZERO
                : monthly.subtract(thisMonth.max(BigDecimal.ZERO)).max(BigDecimal.ZERO).min(remaining);
        YearMonth finish = null;
        if (monthly != null && remaining.signum() > 0) {
            finish = month.plusMonths(remaining.subtract(leftThisMonth)
                    .divide(monthly, 0, RoundingMode.CEILING).min(BigDecimal.valueOf(12_000)).longValue());
        }
        return new SavingsProgress(saved, thisMonth, remaining, leftThisMonth, finish,
                needed(goal.getTargetDate(), remaining, today));
    }

    private static BigDecimal needed(LocalDate targetDate, BigDecimal remaining, LocalDate today) {
        if (targetDate == null || targetDate.isBefore(today) || remaining.signum() == 0) {
            return null;
        }
        long months = ChronoUnit.MONTHS.between(YearMonth.from(today), YearMonth.from(targetDate)) + 1;
        return remaining.divide(BigDecimal.valueOf(months), 2, RoundingMode.CEILING);
    }

    private static BigDecimal sum(Stream<SavingsEntry> entries) {
        return entries.map(SavingsEntry::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
