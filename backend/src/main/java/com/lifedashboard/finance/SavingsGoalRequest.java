package com.lifedashboard.finance;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

record SavingsGoalRequest(
        @NotNull SavingsKind kind,
        @NotBlank @Size(max = 150) String name,
        @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal targetAmount,
        LocalDate targetDate,
        @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal monthlyAmount) {
}
