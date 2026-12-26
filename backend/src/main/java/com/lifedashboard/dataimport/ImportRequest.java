package com.lifedashboard.dataimport;

import com.lifedashboard.goal.GoalImport;
import com.lifedashboard.vision.VisionSectionImport;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Data brought from another tool, such as Notion. Each part is optional. */
public record ImportRequest(
        @Size(max = 500) List<@NotNull @Valid GoalImport> goals,
        @Size(max = 100) List<@NotNull @Valid VisionSectionImport> visionSections) {

    public ImportRequest {
        goals = goals == null ? List.of() : goals;
        visionSections = visionSections == null ? List.of() : visionSections;
    }
}
