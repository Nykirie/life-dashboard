package com.lifedashboard.review;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class ReviewIntegrationTest extends ApiTestSupport {

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));

    private static final String URL = "/api/v1/weekly-reviews/";

    @Test
    void review_belongsToTheWholeWeek_andKnowsTheLastFocus() throws Exception {
        Cookie session = newSession();
        call(PUT, URL + "2026-03-04", session, "{\"wentWell\":\"Ran\",\"toImprove\":\"\",\"focus\":\"Sleep\"}")
                .andExpect(status().isNoContent());
        call(GET, URL + "2026-03-08", session, null).andExpect(jsonPath("$.weekStart").value("2026-03-02"))
                .andExpect(jsonPath("$.text.wentWell").value("Ran"));
        call(GET, URL + "2026-03-09", session, null).andExpect(jsonPath("$.previousFocus").value("Sleep"))
                .andExpect(jsonPath("$.text.focus").value(""));

        call(PUT, URL + "2026-03-02", session, "{\"wentWell\":\" \",\"toImprove\":\"\",\"focus\":\"\"}");
        call(GET, URL + "2026-03-09", session, null).andExpect(jsonPath("$.previousFocus").value(""));
        call(PUT, URL + TODAY.plusDays(7), session, "{\"wentWell\":\"x\",\"toImprove\":\"\",\"focus\":\"\"}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("review.week.future"));
    }

    @Test
    void summary_collectsTheWeek() throws Exception {
        Cookie session = newSession();
        call(PUT, "/api/v1/body/2026-03-02", session, "{\"waterMl\":2000,\"sleepHours\":7,\"stretchMinutes\":10}");
        call(PUT, "/api/v1/body/2026-03-03", session, "{\"waterMl\":1000,\"stretchMinutes\":5}");
        call(PUT, "/api/v1/body/2026-03-09", session, "{\"waterMl\":3000,\"stretchMinutes\":50}");
        call(PUT, "/api/v1/moods/2026-03-04", session, "{\"mood\":4}");
        call(POST, "/api/v1/workouts", session, "{\"kind\":\"RUN\",\"date\":\"2026-03-08\",\"title\":\"Run\",\"exercises\":[]}");

        call(GET, URL + "2026-03-02", session, null).andExpect(jsonPath("$.summary.workouts").value(1))
                .andExpect(jsonPath("$.summary.stretchMinutes").value(15))
                .andExpect(jsonPath("$.summary.averageWaterLiters").value(1.5))
                .andExpect(jsonPath("$.summary.averageSleepHours").value(7.0))
                .andExpect(jsonPath("$.summary.averageMood").value(4.0))
                .andExpect(jsonPath("$.summary.averageEnergy").value(nullValue()));
    }
}
