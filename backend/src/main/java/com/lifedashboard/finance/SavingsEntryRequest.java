package com.lifedashboard.finance;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;

/** A negative amount takes money out. */
record SavingsEntryRequest(@NotNull @Digits(integer = 10, fraction = 2) BigDecimal amount, @NotNull LocalDate date) {
}
