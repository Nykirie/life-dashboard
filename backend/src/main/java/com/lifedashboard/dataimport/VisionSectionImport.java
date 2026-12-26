package com.lifedashboard.dataimport;

import com.lifedashboard.goal.GoalImport;
import com.lifedashboard.goal.GoalStepRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** A section of a vision page in files made for the first version; it becomes a goal with steps. */
public record VisionSectionImport(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 200) List<@NotNull @Valid GoalStepRequest> items) {

    GoalImport toGoal() {
        return new GoalImport(title, null, null, null, null, items);
    }
}
