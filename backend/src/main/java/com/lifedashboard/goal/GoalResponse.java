package com.lifedashboard.goal;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GoalResponse(UUID id, String title, String description, List<String> tags, LocalDate targetDate,
        LocalDate completedAt, UUID imageFileId) {

    static GoalResponse of(Goal goal) {
        return new GoalResponse(goal.getId(), goal.getTitle(), goal.getDescription(),
                goal.getTags().stream().sorted().toList(), goal.getTargetDate(), goal.getCompletedAt(),
                goal.getImageFileId());
    }
}
