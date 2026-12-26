package com.lifedashboard.vision;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record VisionSectionImport(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 200) List<@NotNull @Valid VisionItemRequest> items) {
}
