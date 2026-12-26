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
@Table(name = "transactions")
class Transaction extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TransactionType type;

    private String name;

    @Column(nullable = false)
    private BigDecimal amount;

    @Column(name = "tx_date", nullable = false)
    private LocalDate date;

    @Column(name = "category_id")
    private UUID categoryId;

    private String notes;

    /** The bill it pays, until that bill is deleted. */
    @Column(name = "bill_id", updatable = false)
    private UUID billId;

    /** Paid as a bill, so it does not count as spending of the day. */
    @Column(nullable = false, updatable = false)
    private boolean regular;

    protected Transaction() {
    }

    Transaction(UUID userId) {
        this.userId = userId;
    }

    static Transaction payment(Bill bill, BigDecimal amount, LocalDate date) {
        Transaction payment = new Transaction(bill.getUserId());
        payment.type = bill.getType();
        payment.name = bill.getName();
        payment.amount = amount;
        payment.date = date;
        payment.categoryId = bill.getCategoryId();
        payment.billId = bill.getId();
        payment.regular = true;
        return payment;
    }

    void write(TransactionRequest request) {
        this.type = request.type();
        this.name = blankToNull(request.name());
        this.amount = request.amount();
        this.date = request.date();
        this.categoryId = request.categoryId();
        this.notes = blankToNull(request.notes());
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.strip();
    }

    /** Money spent by choice on a day, unlike a bill. */
    boolean isDailySpending() {
        return type == TransactionType.EXPENSE && !regular;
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

    LocalDate getDate() {
        return date;
    }

    UUID getCategoryId() {
        return categoryId;
    }

    String getNotes() {
        return notes;
    }

    UUID getBillId() {
        return billId;
    }

    boolean isRegular() {
        return regular;
    }
}
