package com.lifedashboard.dataimport;

import com.lifedashboard.goal.GoalService;
import com.lifedashboard.vision.VisionService;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class ImportService {

    private final GoalService goals;
    private final VisionService vision;

    ImportService(GoalService goals, VisionService vision) {
        this.goals = goals;
        this.vision = vision;
    }

    /** All or nothing: one bad record leaves the data as it was. */
    @Transactional
    ImportResponse run(UUID userId, ImportRequest request) {
        int addedGoals = goals.importNew(userId, request.goals());
        int addedSections = vision.importNew(userId, request.visionSections());
        int total = request.goals().size() + request.visionSections().size();
        return new ImportResponse(addedGoals, addedSections, total - addedGoals - addedSections);
    }
}
