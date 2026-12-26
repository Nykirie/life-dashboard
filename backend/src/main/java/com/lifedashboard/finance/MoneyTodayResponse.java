package com.lifedashboard.finance;

import java.util.List;

/** Money on the home screen: {@code dueBills} are unpaid and due within three days or late. */
public record MoneyTodayResponse(CanSpend canSpend, List<BillResponse> dueBills) {
}
