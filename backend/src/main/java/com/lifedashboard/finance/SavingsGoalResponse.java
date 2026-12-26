package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/** The entries are the latest first. */
record SavingsGoalResponse(UUID id, SavingsKind kind, String name, BigDecimal targetAmount, LocalDate targetDate,
        BigDecimal monthlyAmount, SavingsProgress progress, List<Entry> entries) {

    record Entry(UUID id, BigDecimal amount, LocalDate date) {
    }

    static SavingsGoalResponse of(SavingsGoal goal, List<SavingsEntry> entries, LocalDate today) {
        return new SavingsGoalResponse(goal.getId(), goal.getKind(), goal.getName(), goal.getTargetAmount(),
                goal.getTargetDate(), goal.getMonthlyAmount(), SavingsProgress.of(goal, entries, today),
                entries.stream().map(e -> new Entry(e.getId(), e.getAmount(), e.getDate())).toList());
    }
}
