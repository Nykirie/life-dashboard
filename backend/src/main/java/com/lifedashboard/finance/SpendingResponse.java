package com.lifedashboard.finance;

import java.math.BigDecimal;

/** Spending in a period; {@code spent} is null while nothing was ever written down. */
public record SpendingResponse(BigDecimal spent, int noSpendDays) {
}
