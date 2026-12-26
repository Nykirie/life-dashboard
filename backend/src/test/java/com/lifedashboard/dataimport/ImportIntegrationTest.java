package com.lifedashboard.dataimport;

import static org.hamcrest.Matchers.contains;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;

class ImportIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/import";
    private static final String DATA = """
            {"goals":[{"title":"Climb","tags":["Fun"]},{"title":"Picnic","completedAt":"2026-05-01"},{"title":"climb"}],
             "visionSections":[{"title":"Be fit","items":[{"text":"Train","groupTitle":"Daily","done":true}]},
                               {"title":"Know more"}]}""";

    @Test
    void run_addsGoalsAndSections_andASecondRunAddsNothing() throws Exception {
        Cookie session = newSession();

        call(POST, URL, session, DATA).andExpect(status().isOk())
                .andExpect(jsonPath("$.goals").value(2))
                .andExpect(jsonPath("$.visionSections").value(2))
                .andExpect(jsonPath("$.skipped").value(1));
        call(POST, URL, session, DATA)
                .andExpect(jsonPath("$.goals").value(0))
                .andExpect(jsonPath("$.visionSections").value(0))
                .andExpect(jsonPath("$.skipped").value(5));

        call(GET, "/api/v1/goals", session, null).andExpect(jsonPath("$[*].title", contains("Climb", "Picnic")));
        call(GET, "/api/v1/vision", session, null)
                .andExpect(jsonPath("$.sections[*].title", contains("Be fit", "Know more")))
                .andExpect(jsonPath("$.sections[0].items[0].done").value(true));
    }

    @Test
    void run_withOneBadRecord_savesNothing() throws Exception {
        Cookie session = newSession();

        call(POST, URL, session, "{\"goals\":[{\"title\":\"Ok\"},{\"title\":\"Future\",\"completedAt\":\"2099-01-01\"}]}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("date.future.notAllowed"));
        call(POST, URL, session, "{\"goals\":[{\"title\":\"\"}]}").andExpect(status().isBadRequest());

        call(GET, "/api/v1/goals", session, null).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void run_addsTheBodyAndFoodData_once() throws Exception {
        Cookie session = newSession();
        String data = """
                {"workoutPlans":[{"name":"Day 1","exercises":[{"name":"Squat","sets":4,"reps":12}]}],
                 "stretches":[{"name":"Cobra","areas":["CORE"]}],"recipes":[{"name":"Soup"}],
                 "nutritionTargets":{"calories":1700}}""";

        call(POST, URL, session, data).andExpect(status().isOk())
                .andExpect(jsonPath("$.workoutPlans").value(1)).andExpect(jsonPath("$.stretches").value(1))
                .andExpect(jsonPath("$.recipes").value(1)).andExpect(jsonPath("$.nutritionTargets").value(true))
                .andExpect(jsonPath("$.skipped").value(0));
        call(POST, URL, session, data).andExpect(jsonPath("$.nutritionTargets").value(false))
                .andExpect(jsonPath("$.skipped").value(4));

        call(GET, "/api/v1/workout-plans", session, null).andExpect(jsonPath("$[*].name", contains("Day 1")));
    }
}
