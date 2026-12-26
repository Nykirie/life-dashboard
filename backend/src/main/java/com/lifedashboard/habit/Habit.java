package com.lifedashboard.habit;


import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "habits")
public class Habit extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "system_key")
    private String systemKey;

    private String name;

    @Column(nullable = false)
    private String icon;

    @Column(nullable = false)
    private String color;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HabitFrequency frequency;

    @Column(name = "weekly_target")
    private Integer weeklyTarget;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "archived_at")
    private LocalDate archivedAt;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected Habit() {
    }

    Habit(UUID userId, String name, String icon, String color, LocalDate startDate, int sortOrder) {
        this.userId = userId;
        this.name = name;
        this.icon = icon;
        this.color = color;
        this.frequency = HabitFrequency.DAILY;
        this.startDate = startDate;
        this.sortOrder = sortOrder;
    }

    void setName(String name) {
        this.name = name;
    }

    void setIcon(String icon) {
        this.icon = icon;
    }

    void setColor(String color) {
        this.color = color;
    }

    /** A daily habit has no weekly target, so one that was set before is dropped. */
    void setFrequency(HabitFrequency frequency, Integer weeklyTarget) {
        this.frequency = frequency;
        this.weeklyTarget = frequency == HabitFrequency.WEEKLY_TARGET ? weeklyTarget : null;
    }

    void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    void setArchivedAt(LocalDate archivedAt) {
        this.archivedAt = archivedAt;
    }

    void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    /** Started and not archived before the given day. */
    boolean isActiveOn(LocalDate date) {
        return !date.isBefore(startDate) && (archivedAt == null || !date.isAfter(archivedAt));
    }

    boolean isArchived() {
        return archivedAt != null;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getSystemKey() {
        return systemKey;
    }

    public String getName() {
        return name;
    }

    public String getIcon() {
        return icon;
    }

    public String getColor() {
        return color;
    }

    public HabitFrequency getFrequency() {
        return frequency;
    }

    public Integer getWeeklyTarget() {
        return weeklyTarget;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getArchivedAt() {
        return archivedAt;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
