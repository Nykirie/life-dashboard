package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.UUID;

/** One month of money. {@code canSpend} is only for the current month and null until there is income. */
record FinanceMonthResponse(YearMonth month, BigDecimal income, BigDecimal expenses, BigDecimal balance,
        BigDecimal previousIncome, BigDecimal previousExpenses, CanSpend canSpend, List<CategoryShare> byCategory,
        List<Day> days, List<TransactionResponse> transactions) {

    /** Expenses only, the largest first; {@code categoryId} is null for those without a category. */
    record CategoryShare(UUID categoryId, BigDecimal amount, BigDecimal percent) {
    }

    /** Days since the first transaction ever, up to today; {@code spent} leaves out bills. */
    record Day(LocalDate date, BigDecimal spent) {
    }
}
