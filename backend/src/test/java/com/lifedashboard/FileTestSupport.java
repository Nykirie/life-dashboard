package com.lifedashboard;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;

import com.jayway.jsonpath.JsonPath;
import com.lifedashboard.file.TestImages;
import jakarta.servlet.http.Cookie;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.ResultActions;

public abstract class FileTestSupport extends ApiTestSupport {

    protected ResultActions upload(Cookie session, MockMultipartFile file) throws Exception {
        return mockMvc.perform(multipart("/api/v1/files").file(file).cookie(session).with(csrf()));
    }

    /** Uploads a small image and returns its id. */
    protected String uploadImage(Cookie session) throws Exception {
        return id(upload(session, TestImages.png()));
    }

    protected static String id(ResultActions result) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
    }
}
