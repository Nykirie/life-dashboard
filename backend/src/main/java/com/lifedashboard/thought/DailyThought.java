package com.lifedashboard.thought;


import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "daily_thoughts")
public class DailyThought extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Column(name = "thought_date", nullable = false, updatable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String text;

    protected DailyThought() {
    }

    DailyThought(UUID userId, LocalDate date, String text) {
        this.userId = userId;
        this.date = date;
        this.text = text;
    }

    void setText(String text) {
        this.text = text;
    }

    public UUID getUserId() {
        return userId;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getText() {
        return text;
    }
}
