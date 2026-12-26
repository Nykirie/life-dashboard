package com.lifedashboard.reflection;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.UUID;

/** What a month was like. {@code month} is always the first day of the month. */
@Entity
@Table(name = "monthly_reflections")
class MonthlyReflection extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(nullable = false, updatable = false)
    private LocalDate month;

    @Column(nullable = false)
    private String highlights;

    @Column(nullable = false)
    private String challenges;

    @Column(nullable = false)
    private String reflection;

    protected MonthlyReflection() {
    }

    MonthlyReflection(UUID userId, YearMonth month) {
        this.userId = userId;
        this.month = month.atDay(1);
    }

    void write(String highlights, String challenges, String reflection) {
        this.highlights = highlights;
        this.challenges = challenges;
        this.reflection = reflection;
    }

    YearMonth getMonth() {
        return YearMonth.from(month);
    }

    String getHighlights() {
        return highlights;
    }

    String getChallenges() {
        return challenges;
    }

    String getReflection() {
        return reflection;
    }
}
