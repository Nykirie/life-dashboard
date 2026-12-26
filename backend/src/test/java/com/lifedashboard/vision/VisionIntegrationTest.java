package com.lifedashboard.vision;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.FileTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;

class VisionIntegrationTest extends FileTestSupport {

    private static final String URL = "/api/v1/vision";

    @Test
    void boardImage_canBeSetReplacedAndRemoved() throws Exception {
        Cookie session = newSession();
        String first = uploadImage(session);
        String second = uploadImage(session);

        call(PUT, URL + "/board-image", session, "{\"fileId\":\"%s\"}".formatted(first))
                .andExpect(status().isNoContent());
        call(PUT, URL + "/board-image", session, "{\"fileId\":\"%s\"}".formatted(second))
                .andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$.boardImageFileId").value(second));
        call(GET, "/api/v1/files/" + first, session, null).andExpect(status().isNotFound());

        call(PUT, URL + "/board-image", session, "{\"fileId\":null}").andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$.boardImageFileId").value(nullValue()));
    }

    @Test
    void otherUsersImage_isNotFound() throws Exception {
        String image = uploadImage(newSession());

        call(PUT, URL + "/board-image", newSession(), "{\"fileId\":\"%s\"}".formatted(image))
                .andExpect(status().isNotFound());
    }
}
