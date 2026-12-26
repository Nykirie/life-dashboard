package com.lifedashboard.meal;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;
import java.math.RoundingMode;

/** Energy and nutrients in grams. A missing value means "not known". */
@Embeddable
public record Macros(
        @DecimalMin("0") @DecimalMax("99999") BigDecimal calories,
        @DecimalMin("0") @DecimalMax("99999") @Column(name = "protein_g") BigDecimal protein,
        @DecimalMin("0") @DecimalMax("99999") @Column(name = "carbs_g") BigDecimal carbs,
        @DecimalMin("0") @DecimalMax("99999") @Column(name = "fat_g") BigDecimal fat,
        @DecimalMin("0") @DecimalMax("99999") @Column(name = "fiber_g") BigDecimal fiber) {

    static final Macros UNKNOWN = new Macros(null, null, null, null, null);
    static final Macros ZERO = new Macros(BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO,
            BigDecimal.ZERO);

    static Macros orUnknown(Macros macros) {
        return macros == null ? UNKNOWN : macros;
    }

    /** Rounded to one decimal. */
    Macros times(BigDecimal servings) {
        return new Macros(times(calories, servings), times(protein, servings), times(carbs, servings),
                times(fat, servings), times(fiber, servings));
    }

    /** Unknown values add nothing. */
    Macros plus(Macros other) {
        return new Macros(sum(calories, other.calories), sum(protein, other.protein), sum(carbs, other.carbs),
                sum(fat, other.fat), sum(fiber, other.fiber));
    }

    private static BigDecimal times(BigDecimal value, BigDecimal servings) {
        return value == null ? null : value.multiply(servings).setScale(1, RoundingMode.HALF_UP);
    }

    private static BigDecimal sum(BigDecimal a, BigDecimal b) {
        return b == null ? a : a.add(b);
    }
}
