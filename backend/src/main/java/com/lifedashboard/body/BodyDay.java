package com.lifedashboard.body;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

/** What was written down about the body on one day. */
@Entity
@Table(name = "body_days")
class BodyDay extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "day_date", nullable = false, updatable = false)
    private LocalDate date;

    @Column(name = "water_ml", nullable = false)
    private int waterMl;

    @Column(name = "sleep_hours")
    private BigDecimal sleepHours;

    @Column(name = "stretch_minutes", nullable = false)
    private int stretchMinutes;

    protected BodyDay() {
    }

    BodyDay(UUID userId, LocalDate date) {
        this.userId = userId;
        this.date = date;
    }

    void write(int waterMl, BigDecimal sleepHours, int stretchMinutes) {
        this.waterMl = waterMl;
        this.sleepHours = sleepHours;
        this.stretchMinutes = stretchMinutes;
    }

    LocalDate getDate() {
        return date;
    }

    int getWaterMl() {
        return waterMl;
    }

    BigDecimal getSleepHours() {
        return sleepHours;
    }

    int getStretchMinutes() {
        return stretchMinutes;
    }
}
