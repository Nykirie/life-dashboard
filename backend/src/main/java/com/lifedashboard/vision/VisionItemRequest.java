package com.lifedashboard.vision;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** A missing {@code done} means not done. */
public record VisionItemRequest(
        @NotBlank @Size(max = 300) String text,
        @Size(max = 200) String groupTitle,
        Boolean done) {

    public VisionItemRequest {
        done = Boolean.TRUE.equals(done);
    }
}
