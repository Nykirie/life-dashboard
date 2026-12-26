package com.lifedashboard.thought;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;

class ThoughtIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/thoughts";

    private void save(Cookie session, String date, String text) throws Exception {
        call(PUT, URL + "/" + date, session, "{\"text\":\"%s\"}".formatted(text)).andExpect(status().isOk());
    }

    @Test
    void save_twiceOnOneDay_replacesTheText() throws Exception {
        Cookie session = newSession();
        save(session, "2026-12-09", "First");
        save(session, "2026-12-09", "  Second ");
        call(GET, URL + "/2026-12-09", session, null).andExpect(jsonPath("$.text").value("Second"));
        call(GET, URL, session, null).andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void save_blankText_deletesTheThought() throws Exception {
        Cookie session = newSession();
        save(session, "2026-12-09", "First");
        call(PUT, URL + "/2026-12-09", session, "{\"text\":\"  \"}").andExpect(status().isNoContent());
        call(GET, URL + "/2026-12-09", session, null).andExpect(status().isNotFound());
        call(PUT, URL + "/2026-12-09", session, "{\"text\":\"\"}").andExpect(status().isNoContent());
    }

    @Test
    void save_missingOrTooLongText_returns400() throws Exception {
        Cookie session = newSession();
        call(PUT, URL + "/2026-12-09", session, "{}").andExpect(status().isBadRequest());
        call(PUT, URL + "/2026-12-09", session, "{\"text\":\"%s\"}".formatted("x".repeat(1001)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
    }

    @Test
    void list_isNewestFirst_andSearchIgnoresCase() throws Exception {
        Cookie session = newSession();
        save(session, "2026-12-07", "Sunny walk");
        save(session, "2026-12-09", "Good coffee");
        save(session, "2026-12-08", "Long WALK, 100% fun");
        call(GET, URL, session, null)
                .andExpect(jsonPath("$.content[*].date", contains("2026-12-09", "2026-12-08", "2026-12-07")));
        call(GET, URL + "?q=walk", session, null).andExpect(jsonPath("$.content", hasSize(2)));
        call(GET, URL + "?q=%", session, null).andExpect(jsonPath("$.content", hasSize(1)));
        call(GET, URL + "?page=-1", session, null).andExpect(status().isBadRequest());
    }

    @Test
    void thoughts_belongToOneUser() throws Exception {
        Cookie owner = newSession();
        save(owner, "2026-12-09", "Private");
        Cookie other = newSession();
        call(GET, URL + "/2026-12-09", other, null).andExpect(status().isNotFound());
        call(DELETE, URL + "/2026-12-09", other, null).andExpect(status().isNotFound());
        call(GET, URL, other, null).andExpect(jsonPath("$.content", hasSize(0)));
        call(DELETE, URL + "/2026-12-09", owner, null).andExpect(status().isNoContent());
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }
}
