package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/** What was chosen for one day instead of the usual week. Without items it is a day of rest. */
@Entity
@Table(name = "training_days")
class TrainingDay extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "day_date", nullable = false, updatable = false)
    private LocalDate date;

    @ElementCollection
    @CollectionTable(name = "training_day_items", joinColumns = @JoinColumn(name = "day_id"))
    @OrderColumn(name = "position")
    private List<TrainingItem> items = new ArrayList<>();

    protected TrainingDay() {
    }

    TrainingDay(UUID userId, LocalDate date) {
        this.userId = userId;
        this.date = date;
    }

    void write(List<TrainingItem> chosen) {
        this.items.clear();
        this.items.addAll(chosen);
    }

    LocalDate getDate() {
        return date;
    }

    List<TrainingItem> getItems() {
        return items;
    }
}
