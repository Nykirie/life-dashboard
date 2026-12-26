package com.lifedashboard.finance;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "savings_goals")
class SavingsGoal extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SavingsKind kind;

    @Column(nullable = false)
    private String name;

    /** What to collect, or what is owed. */
    @Column(name = "target_amount", nullable = false)
    private BigDecimal targetAmount;

    @Column(name = "target_date")
    private LocalDate targetDate;

    /** What to put in every month; kept out of the money that can be spent. */
    @Column(name = "monthly_amount")
    private BigDecimal monthlyAmount;

    protected SavingsGoal() {
    }

    SavingsGoal(UUID userId) {
        this.userId = userId;
    }

    void write(SavingsGoalRequest request) {
        this.kind = request.kind();
        this.name = request.name().strip();
        this.targetAmount = request.targetAmount();
        this.targetDate = request.targetDate();
        this.monthlyAmount = request.monthlyAmount();
    }

    SavingsKind getKind() {
        return kind;
    }

    String getName() {
        return name;
    }

    BigDecimal getTargetAmount() {
        return targetAmount;
    }

    LocalDate getTargetDate() {
        return targetDate;
    }

    BigDecimal getMonthlyAmount() {
        return monthlyAmount;
    }
}
