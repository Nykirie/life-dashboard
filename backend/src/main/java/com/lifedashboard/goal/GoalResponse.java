package com.lifedashboard.goal;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GoalResponse(UUID id, String title, String description, List<String> tags, LocalDate targetDate,
        LocalDate completedAt, UUID imageFileId, List<Step> steps) {

    static GoalResponse of(Goal goal, List<GoalStep> steps) {
        return new GoalResponse(goal.getId(), goal.getTitle(), goal.getDescription(),
                goal.getTags().stream().sorted().toList(), goal.getTargetDate(), goal.getCompletedAt(),
                goal.getImageFileId(), steps.stream().map(Step::of).toList());
    }

    public record Step(UUID id, String groupTitle, String text, boolean done) {

        static Step of(GoalStep step) {
            return new Step(step.getId(), step.getGroupTitle(), step.getText(), step.isDone());
        }
    }
}
