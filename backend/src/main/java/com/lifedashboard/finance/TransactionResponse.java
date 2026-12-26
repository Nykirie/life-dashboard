package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** {@code regular} marks the payment of a bill. */
record TransactionResponse(UUID id, TransactionType type, String name, BigDecimal amount, LocalDate date,
        UUID categoryId, String notes, boolean regular) {

    static TransactionResponse of(Transaction transaction) {
        return new TransactionResponse(transaction.getId(), transaction.getType(), transaction.getName(),
                transaction.getAmount(), transaction.getDate(), transaction.getCategoryId(), transaction.getNotes(),
                transaction.isRegular());
    }
}
