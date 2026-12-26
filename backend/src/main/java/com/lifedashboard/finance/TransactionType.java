package com.lifedashboard.finance;

import com.lifedashboard.category.CategoryKind;

public enum TransactionType {

    INCOME,
    EXPENSE;

    CategoryKind categoryKind() {
        return CategoryKind.valueOf(name());
    }
}
