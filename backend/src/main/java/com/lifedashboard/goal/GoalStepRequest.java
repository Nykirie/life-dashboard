package com.lifedashboard.goal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** A missing {@code done} means not done. */
public record GoalStepRequest(
        @NotBlank @Size(max = 300) String text,
        @Size(max = 200) String groupTitle,
        Boolean done) {

    public GoalStepRequest {
        done = Boolean.TRUE.equals(done);
    }
}
