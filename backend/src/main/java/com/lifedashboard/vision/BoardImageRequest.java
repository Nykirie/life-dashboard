package com.lifedashboard.vision;

import java.util.UUID;

/** {@code null} removes the image. */
public record BoardImageRequest(UUID fileId) {
}
