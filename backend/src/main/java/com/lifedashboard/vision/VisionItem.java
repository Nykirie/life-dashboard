package com.lifedashboard.vision;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

/** A line of a section's checklist, optionally under a group title. Belongs to the owner of the section. */
@Entity
@Table(name = "vision_items")
class VisionItem extends BaseEntity {

    @Column(name = "section_id", nullable = false, updatable = false)
    private UUID sectionId;

    @Column(name = "group_title")
    private String groupTitle;

    @Column(nullable = false)
    private String text;

    @Column(nullable = false)
    private boolean done;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected VisionItem() {
    }

    VisionItem(UUID sectionId, int sortOrder) {
        this.sectionId = sectionId;
        this.sortOrder = sortOrder;
    }

    void update(String text, String groupTitle, boolean done) {
        this.text = text;
        this.groupTitle = groupTitle;
        this.done = done;
    }

    UUID getSectionId() {
        return sectionId;
    }

    String getGroupTitle() {
        return groupTitle;
    }

    String getText() {
        return text;
    }

    boolean isDone() {
        return done;
    }

    int getSortOrder() {
        return sortOrder;
    }
}
