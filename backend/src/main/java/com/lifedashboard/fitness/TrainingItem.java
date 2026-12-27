package com.lifedashboard.fitness;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalTime;

/** Something to go to on a day. The title is who leads it or what it is; the time is null when it can be any. */
@Embeddable
public record TrainingItem(
        @Enumerated(EnumType.STRING) @Column(nullable = false) @NotNull WorkoutKind kind,
        @Size(max = 120) String title,
        @Column(name = "start_time") @JsonFormat(pattern = "HH:mm") LocalTime startTime) {

    public TrainingItem {
        title = title == null || title.isBlank() ? null : title.strip();
    }
}
