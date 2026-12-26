package com.lifedashboard.category;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "categories")
public class Category extends BaseEntity {

    @Column(name = "user_id", nullable = false, updatable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private CategoryKind kind;

    @Column(name = "system_key")
    private String systemKey;

    private String name;

    @Column(nullable = false)
    private String color;

    @Column(name = "is_event", nullable = false)
    private boolean event;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected Category() {
    }

    public Category(UUID userId, CategoryKind kind, String name, String color, boolean event, int sortOrder) {
        this.userId = userId;
        this.kind = kind;
        this.name = name;
        this.color = color;
        this.event = event && kind == CategoryKind.TASK;
        this.sortOrder = sortOrder;
    }

    void update(String name, String color, Boolean event) {
        if (name != null) {
            this.name = name;
        }
        if (color != null) {
            this.color = color;
        }
        if (event != null) {
            this.event = event && kind == CategoryKind.TASK;
        }
    }

    void setSortOrder(int sortOrder) {
        this.sortOrder = sortOrder;
    }

    public UUID getUserId() {
        return userId;
    }

    public CategoryKind getKind() {
        return kind;
    }

    public String getSystemKey() {
        return systemKey;
    }

    public String getName() {
        return name;
    }

    public String getColor() {
        return color;
    }

    public boolean isEvent() {
        return event;
    }

    public int getSortOrder() {
        return sortOrder;
    }
}
