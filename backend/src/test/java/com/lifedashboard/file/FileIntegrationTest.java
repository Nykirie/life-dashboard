package com.lifedashboard.file;

import static org.springframework.http.HttpMethod.GET;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.FileTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

class FileIntegrationTest extends FileTestSupport {

    @Test
    void upload_thenRead_returnsTheSameImage() throws Exception {
        Cookie session = newSession();
        String id = uploadImage(session);

        call(GET, "/api/v1/files/" + id, session, null)
                .andExpect(status().isOk())
                .andExpect(content().contentType("image/png"))
                .andExpect(content().bytes(TestImages.PNG))
                .andExpect(header().string("Cache-Control", "max-age=86400, private"))
                .andExpect(header().string("X-Content-Type-Options", "nosniff"));
    }

    @Test
    void read_byAnotherUserOrWithoutSession_isRefused() throws Exception {
        String id = uploadImage(newSession());

        call(GET, "/api/v1/files/" + id, newSession(), null).andExpect(status().isNotFound());
        mockMvc.perform(get("/api/v1/files/" + id)).andExpect(status().isUnauthorized());
    }

    @Test
    void upload_checksTheContentAndNotTheNameOrDeclaredType() throws Exception {
        Cookie session = newSession();
        var page = new MockMultipartFile("file", "photo.png", "image/png", "<html><script>1</script></html>".getBytes());
        var svg = new MockMultipartFile("file", "a.svg", "image/svg+xml",
                "<svg xmlns=\"http://www.w3.org/2000/svg\"/>".getBytes());
        var empty = new MockMultipartFile("file", "photo.png", "image/png", new byte[0]);

        for (var file : new MockMultipartFile[] {page, svg, empty}) {
            upload(session, file).andExpect(status().isUnsupportedMediaType())
                    .andExpect(jsonPath("$.code").value("file.type.notAllowed"));
        }
    }
}
