package com.lifedashboard.body;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;

/** The whole day; {@code sleepHours} is null until it is entered. */
public record SaveBodyDayRequest(
        @Min(0) @Max(10000) int waterMl,
        @DecimalMin("0") @DecimalMax("24") BigDecimal sleepHours,
        @Min(0) @Max(600) int stretchMinutes) {
}
