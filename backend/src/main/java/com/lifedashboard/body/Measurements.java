package com.lifedashboard.body;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import java.math.BigDecimal;

/** Kilograms and centimetres; null for what was not measured. */
@Embeddable
public record Measurements(
        @Column(name = "weight_kg") @DecimalMin("20") @DecimalMax("400") @Digits(integer = 3, fraction = 1)
        BigDecimal weightKg,
        @Column(name = "bust_cm") @DecimalMin("30") @DecimalMax("300") @Digits(integer = 3, fraction = 1)
        BigDecimal bustCm,
        @Column(name = "waist_cm") @DecimalMin("30") @DecimalMax("300") @Digits(integer = 3, fraction = 1)
        BigDecimal waistCm,
        @Column(name = "hips_cm") @DecimalMin("30") @DecimalMax("300") @Digits(integer = 3, fraction = 1)
        BigDecimal hipsCm) {

    static final Measurements NONE = new Measurements(null, null, null, null);
}
