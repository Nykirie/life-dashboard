package com.lifedashboard.finance;

import java.math.BigDecimal;
import java.time.YearMonth;

record MonthTotals(YearMonth month, BigDecimal income, BigDecimal expenses) {
}
