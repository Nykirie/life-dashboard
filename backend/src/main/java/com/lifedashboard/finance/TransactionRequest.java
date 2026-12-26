package com.lifedashboard.finance;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** The whole transaction. Without a name it is shown under its category. */
record TransactionRequest(
        @NotNull TransactionType type,
        @Size(max = 150) String name,
        @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal amount,
        @NotNull LocalDate date,
        UUID categoryId,
        @Size(max = 2000) String notes) {
}
