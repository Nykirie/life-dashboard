package com.lifedashboard.finance;

import com.lifedashboard.user.UserCalendars;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reports over the transactions, the bills and the savings. */
@Service
@Transactional(readOnly = true)
public class FinanceService {

    private static final int DUE_SOON_DAYS = 3;

    private final TransactionRepository transactions;
    private final BillService bills;
    private final SavingsService savings;
    private final UserCalendars calendars;

    FinanceService(TransactionRepository transactions, BillService bills, SavingsService savings,
            UserCalendars calendars) {
        this.transactions = transactions;
        this.bills = bills;
        this.savings = savings;
        this.calendars = calendars;
    }

    FinanceMonthResponse month(UUID userId, YearMonth month) {
        LocalDate today = calendars.of(userId).today();
        List<Transaction> current = inMonth(userId, month);
        List<Transaction> previous = inMonth(userId, month.minusMonths(1));
        BigDecimal income = total(current, TransactionType.INCOME);
        BigDecimal expenses = total(current, TransactionType.EXPENSE);
        return new FinanceMonthResponse(month, income, expenses, income.subtract(expenses),
                total(previous, TransactionType.INCOME), total(previous, TransactionType.EXPENSE),
                month.equals(YearMonth.from(today)) ? canSpend(current, bills.list(userId), savings.list(userId), today)
                        : null,
                byCategory(current, expenses), days(userId, current, month.atDay(1), month.atEndOfMonth(), today),
                current.stream().map(TransactionResponse::of).toList());
    }

    List<MonthTotals> year(UUID userId, int year) {
        LocalDate first = LocalDate.of(year, 1, 1);
        Map<YearMonth, List<Transaction>> byMonth = between(userId, first, first.plusYears(1).minusDays(1)).stream()
                .collect(Collectors.groupingBy(t -> YearMonth.from(t.getDate())));
        return IntStream.rangeClosed(1, 12).mapToObj(m -> YearMonth.of(year, m)).map(month -> {
            List<Transaction> own = byMonth.getOrDefault(month, List.of());
            return new MonthTotals(month, total(own, TransactionType.INCOME), total(own, TransactionType.EXPENSE));
        }).toList();
    }

    public MoneyTodayResponse today(UUID userId) {
        LocalDate today = calendars.of(userId).today();
        List<BillResponse> all = bills.list(userId);
        return new MoneyTodayResponse(
                canSpend(inMonth(userId, YearMonth.from(today)), all, savings.list(userId), today),
                all.stream().filter(b -> b.type() == TransactionType.EXPENSE && !b.paid()
                        && !b.dueDate().isAfter(today.plusDays(DUE_SOON_DAYS))).toList());
    }

    public SpendingResponse spending(UUID userId, LocalDate from, LocalDate to) {
        LocalDate first = transactions.firstDate(userId);
        if (first == null || first.isAfter(to)) {
            return new SpendingResponse(null, 0);
        }
        List<Transaction> own = between(userId, from, to);
        long quiet = days(userId, own, from, to, calendars.of(userId).today()).stream()
                .filter(day -> day.spent().signum() == 0).count();
        return new SpendingResponse(total(own, TransactionType.EXPENSE), (int) quiet);
    }

    private static CanSpend canSpend(List<Transaction> month, List<BillResponse> bills,
            List<SavingsGoalResponse> goals, LocalDate today) {
        BigDecimal income = total(month, TransactionType.INCOME).add(unpaid(bills, TransactionType.INCOME));
        if (income.signum() == 0) {
            return null;
        }
        BigDecimal putAside = sum(goals.stream().map(g -> g.progress().savedThisMonth().add(g.progress().leftThisMonth())));
        BigDecimal committed = total(month, TransactionType.EXPENSE).add(unpaid(bills, TransactionType.EXPENSE))
                .add(putAside);
        return CanSpend.of(income, committed, spentOn(month, today), today);
    }

    private static List<FinanceMonthResponse.CategoryShare> byCategory(List<Transaction> month, BigDecimal expenses) {
        Map<UUID, BigDecimal> amounts = new HashMap<>();
        month.stream().filter(t -> t.getType() == TransactionType.EXPENSE)
                .forEach(t -> amounts.merge(t.getCategoryId(), t.getAmount(), BigDecimal::add));
        return amounts.entrySet().stream()
                .map(e -> new FinanceMonthResponse.CategoryShare(e.getKey(), e.getValue(),
                        e.getValue().multiply(BigDecimal.valueOf(100)).divide(expenses, 1, RoundingMode.HALF_UP)))
                .sorted(Comparator.comparing(FinanceMonthResponse.CategoryShare::amount).reversed()).toList();
    }

    /** BR-FIN-9: days before the first transaction are unknown, not days without spending. */
    private List<FinanceMonthResponse.Day> days(UUID userId, List<Transaction> own, LocalDate from, LocalDate to,
            LocalDate today) {
        LocalDate first = transactions.firstDate(userId);
        if (first == null) {
            return List.of();
        }
        LocalDate start = first.isAfter(from) ? first : from;
        LocalDate end = to.isAfter(today) ? today : to;
        return start.isAfter(end) ? List.of() : start.datesUntil(end.plusDays(1))
                .map(day -> new FinanceMonthResponse.Day(day, spentOn(own, day))).toList();
    }

    private List<Transaction> inMonth(UUID userId, YearMonth month) {
        return between(userId, month.atDay(1), month.atEndOfMonth());
    }

    private List<Transaction> between(UUID userId, LocalDate from, LocalDate to) {
        return transactions.findByUserIdAndDateBetweenOrderByDateDescCreatedAtDesc(userId, from, to);
    }

    private static BigDecimal spentOn(List<Transaction> own, LocalDate day) {
        return sum(own.stream().filter(t -> t.isDailySpending() && t.getDate().equals(day)).map(Transaction::getAmount));
    }

    private static BigDecimal total(List<Transaction> own, TransactionType type) {
        return sum(own.stream().filter(t -> t.getType() == type).map(Transaction::getAmount));
    }

    private static BigDecimal unpaid(List<BillResponse> bills, TransactionType type) {
        return sum(bills.stream().filter(b -> b.type() == type && !b.paid()).map(BillResponse::amount));
    }

    private static BigDecimal sum(Stream<BigDecimal> amounts) {
        return amounts.reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
