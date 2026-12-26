package com.lifedashboard.goal;

import com.lifedashboard.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

/** A line of a goal's checklist, optionally under a group title. Belongs to the owner of the goal. */
@Entity
@Table(name = "goal_steps")
class GoalStep extends BaseEntity {

    @Column(name = "goal_id", nullable = false, updatable = false)
    private UUID goalId;

    @Column(name = "group_title")
    private String groupTitle;

    @Column(nullable = false)
    private String text;

    @Column(nullable = false)
    private boolean done;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    protected GoalStep() {
    }

    GoalStep(UUID goalId, int sortOrder) {
        this.goalId = goalId;
        this.sortOrder = sortOrder;
    }

    void update(String text, String groupTitle, boolean done) {
        this.text = text;
        this.groupTitle = groupTitle;
        this.done = done;
    }

    UUID getGoalId() {
        return goalId;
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
