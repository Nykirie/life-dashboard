package com.lifedashboard.fitness;

import java.util.List;
import java.util.UUID;

public record StretchResponse(UUID id, String name, String description, String benefits, List<BodyArea> areas) {

    static StretchResponse of(Stretch stretch) {
        return new StretchResponse(stretch.getId(), stretch.getName(), stretch.getDescription(),
                stretch.getBenefits(), stretch.getAreas().stream().sorted().toList());
    }
}
