package com.lifedashboard.body;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/** The weight and the sizes measured on one day. */
@Entity
@Table(name = "body_measurements")
class BodyMeasurement extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "measured_on", nullable = false, updatable = false)
    private LocalDate date;

    @Embedded
    private Measurements values;

    protected BodyMeasurement() {
    }

    BodyMeasurement(UUID userId, LocalDate date) {
        this.userId = userId;
        this.date = date;
    }

    LocalDate getDate() {
        return date;
    }

    Measurements getValues() {
        return values;
    }

    void setValues(Measurements values) {
        this.values = values;
    }
}
