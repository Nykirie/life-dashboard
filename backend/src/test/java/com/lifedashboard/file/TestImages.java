package com.lifedashboard.file;

import java.util.Base64;
import org.springframework.mock.web.MockMultipartFile;

public final class TestImages {

    /** A real 1x1 PNG. */
    public static final byte[] PNG = Base64.getDecoder().decode(
            "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==");

    private TestImages() {
    }

    public static MockMultipartFile png() {
        return new MockMultipartFile("file", "photo.png", "image/png", PNG);
    }
}
