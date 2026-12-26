package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

/** A bill with its state in the current month. */
public record BillResponse(UUID id, TransactionType type, String name, BigDecimal amount, int dueDay, UUID categoryId,
        LocalDate dueDate, boolean paid) {

    static BillResponse of(Bill bill, YearMonth month, boolean paid) {
        return new BillResponse(bill.getId(), bill.getType(), bill.getName(), bill.getAmount(), bill.getDueDay(),
                bill.getCategoryId(), bill.dueIn(month), paid);
    }
}
