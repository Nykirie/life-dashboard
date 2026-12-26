package com.lifedashboard.finance;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** Money put into a goal; negative when it is taken out. */
@Entity
@Table(name = "savings_entries")
class SavingsEntry extends BaseEntity {

    @Column(name = "goal_id", nullable = false, updatable = false)
    private UUID goalId;

    @Column(nullable = false, updatable = false)
    private BigDecimal amount;

    @Column(name = "entry_date", nullable = false, updatable = false)
    private LocalDate date;

    protected SavingsEntry() {
    }

    SavingsEntry(UUID goalId, BigDecimal amount, LocalDate date) {
        this.goalId = goalId;
        this.amount = amount;
        this.date = date;
    }

    UUID getGoalId() {
        return goalId;
    }

    BigDecimal getAmount() {
        return amount;
    }

    LocalDate getDate() {
        return date;
    }
}
