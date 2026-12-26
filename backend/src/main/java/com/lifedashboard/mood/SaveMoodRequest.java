package com.lifedashboard.mood;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/** Both ratings of the day; when both are missing the entry is removed. */
public record SaveMoodRequest(@Min(1) @Max(5) Integer mood, @Min(1) @Max(5) Integer energy) {
}
