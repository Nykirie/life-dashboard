package com.lifedashboard.fitness;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;
import java.time.DayOfWeek;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/** A place in the usual week, such as a class at noon on Monday and Friday. */
@Entity
@Table(name = "training_slots")
class TrainingSlot extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Embedded
    private TrainingItem item;

    /** false for what happens only sometimes. */
    @Column(nullable = false)
    private boolean regular;

    @ElementCollection
    @CollectionTable(name = "training_slot_weekdays", joinColumns = @JoinColumn(name = "slot_id"))
    @Column(name = "weekday", nullable = false)
    @Enumerated(EnumType.STRING)
    private Set<DayOfWeek> weekdays = new HashSet<>();

    protected TrainingSlot() {
    }

    TrainingSlot(UUID userId) {
        this.userId = userId;
    }

    void write(TrainingSlotRequest request) {
        this.item = request.item();
        this.regular = request.regular();
        this.weekdays.retainAll(request.weekdays());
        this.weekdays.addAll(request.weekdays());
    }

    TrainingItem getItem() {
        return item;
    }

    boolean isRegular() {
        return regular;
    }

    Set<DayOfWeek> getWeekdays() {
        return weekdays;
    }
}
