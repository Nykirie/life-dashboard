package com.lifedashboard.mood;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class MoodIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/moods";

    @Test
    void save_replacesTheDay_andNoRatingsRemoveIt() throws Exception {
        Cookie session = newSession();
        call(PUT, URL + "/2026-03-02", session, "{\"mood\":4}").andExpect(status().isOk())
                .andExpect(jsonPath("$.mood").value(4)).andExpect(jsonPath("$.energy").value(nullValue()));
        call(PUT, URL + "/2026-03-02", session, "{\"mood\":5,\"energy\":2}").andExpect(status().isOk());
        call(PUT, URL + "/2026-03-01", session, "{\"energy\":1}").andExpect(status().isOk());
        call(PUT, URL + "/2025-12-31", session, "{\"mood\":1}").andExpect(status().isOk());

        call(GET, URL + "?year=2026", session, null)
                .andExpect(jsonPath("$[*].date", contains("2026-03-01", "2026-03-02")))
                .andExpect(jsonPath("$[1].mood").value(5)).andExpect(jsonPath("$[1].energy").value(2));
        call(GET, "/api/v1/dashboard?date=2026-03-02", session, null).andExpect(jsonPath("$.mood.mood").value(5));

        call(PUT, URL + "/2026-03-02", session, "{}").andExpect(status().isNoContent());
        call(GET, URL + "?year=2026", session, null).andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void save_refusesFutureDaysAndValuesOffTheScale() throws Exception {
        Cookie session = newSession();
        LocalDate tomorrow = LocalDate.now(ZoneId.of("Europe/Sofia")).plusDays(1);

        call(PUT, URL + "/" + tomorrow, session, "{\"mood\":3}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("date.future.notAllowed"));
        for (int off : new int[] {0, 6}) {
            call(PUT, URL + "/2026-03-02", session, "{\"mood\":%d}".formatted(off)).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.fieldErrors[0].field").value("mood"));
        }
    }

    @Test
    void moods_belongToOneUser() throws Exception {
        call(PUT, URL + "/2026-03-02", newSession(), "{\"mood\":3}").andExpect(status().isOk());

        call(GET, URL + "?year=2026", newSession(), null).andExpect(jsonPath("$", hasSize(0)));
        mockMvc.perform(get(URL + "?year=2026")).andExpect(status().isUnauthorized());
    }
}
