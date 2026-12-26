package com.lifedashboard.vision;

import java.util.UUID;

/** {@code null} until there is a picture. */
public record VisionResponse(UUID boardImageFileId) {
}
