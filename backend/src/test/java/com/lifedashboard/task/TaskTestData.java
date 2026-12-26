package com.lifedashboard.task;

import static org.springframework.http.HttpMethod.POST;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Small helpers shared by task and category tests. */
public final class TaskTestData {

    private TaskTestData() {
    }

    /** Creates a task from raw JSON and returns its id. */
    public static String create(ApiTestSupport test, Cookie session, String json) throws Exception {
        String body = test.call(POST, "/api/v1/tasks", session, json).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return field(body, "id");
    }

    /** Reads a top-level string field from a flat JSON response without a JSON dependency in tests. */
    public static String field(String json, String name) {
        Matcher m = Pattern.compile("\"" + name + "\":\"([^\"]*)\"").matcher(json);
        if (!m.find()) {
            throw new IllegalStateException("Field " + name + " not found in " + json);
        }
        return m.group(1);
    }
}
