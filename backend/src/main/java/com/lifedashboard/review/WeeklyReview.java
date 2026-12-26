package com.lifedashboard.review;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

/** The written look back on a week. {@code weekStart} is its first day. */
@Entity
@Table(name = "weekly_reviews")
class WeeklyReview extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "week_start", nullable = false, updatable = false)
    private LocalDate weekStart;

    @Column(name = "went_well", nullable = false)
    private String wentWell;

    @Column(name = "to_improve", nullable = false)
    private String toImprove;

    @Column(nullable = false)
    private String focus;

    protected WeeklyReview() {
    }

    WeeklyReview(UUID userId, LocalDate weekStart) {
        this.userId = userId;
        this.weekStart = weekStart;
    }

    void write(ReviewText text) {
        this.wentWell = text.wentWell();
        this.toImprove = text.toImprove();
        this.focus = text.focus();
    }

    String getWentWell() {
        return wentWell;
    }

    String getToImprove() {
        return toImprove;
    }

    String getFocus() {
        return focus;
    }
}
