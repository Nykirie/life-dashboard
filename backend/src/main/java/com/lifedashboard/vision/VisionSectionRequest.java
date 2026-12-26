package com.lifedashboard.vision;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record VisionSectionRequest(@NotBlank @Size(max = 200) String title, UUID imageFileId) {
}
