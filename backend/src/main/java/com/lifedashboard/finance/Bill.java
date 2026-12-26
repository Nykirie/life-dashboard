package com.lifedashboard.finance;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

/** Money that comes or goes every month, such as rent or a salary. */
@Entity
@Table(name = "bills")
class Bill extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(name = "due_day", nullable = false)
    private int dueDay;

    @Column(name = "category_id")
    private UUID categoryId;

    protected Bill() {
    }

    Bill(UUID userId) {
        this.userId = userId;
    }

    void write(BillRequest request) {
        this.type = request.type();
        this.name = request.name().strip();
        this.amount = request.amount();
        this.dueDay = request.dueDay();
        this.categoryId = request.categoryId();
    }

    /** The last day of the month when the month is too short. */
    LocalDate dueIn(YearMonth month) {
        return month.atDay(Math.min(dueDay, month.lengthOfMonth()));
    }

    UUID getUserId() {
        return userId;
    }

    TransactionType getType() {
        return type;
    }

    String getName() {
        return name;
    }

    BigDecimal getAmount() {
        return amount;
    }

    int getDueDay() {
        return dueDay;
    }

    UUID getCategoryId() {
        return categoryId;
    }
}
