package com.lifedashboard.reflection;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import com.lifedashboard.task.TaskTestData;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;

class ReflectionIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/reflections";

    @Autowired
    private JdbcClient jdbc;

    private static String text(String highlights, String challenges, String reflection) {
        return "{\"highlights\":\"%s\",\"challenges\":\"%s\",\"reflection\":\"%s\"}"
                .formatted(highlights, challenges, reflection);
    }

    @Test
    void save_createsReplacesAndRemoves() throws Exception {
        Cookie session = newSession();
        call(GET, URL + "/2026-03", session, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.text.highlights").value(""));

        call(PUT, URL + "/2026-03", session, text("Sea", "", "")).andExpect(status().isNoContent());
        call(PUT, URL + "/2026-03", session, text("Sea", "Sleep", "Rest more")).andExpect(status().isNoContent());
        call(PUT, URL + "/2026-04", session, text("", "", "x".repeat(300))).andExpect(status().isNoContent());

        call(GET, URL + "/2026-03", session, null)
                .andExpect(jsonPath("$.text.challenges").value("Sleep"))
                .andExpect(jsonPath("$.text.reflection").value("Rest more"));
        call(GET, URL, session, null)
                .andExpect(jsonPath("$[*].month", contains("2026-04", "2026-03")))
                .andExpect(jsonPath("$[*].preview", contains("x".repeat(200) + "…", "Sea")));

        call(PUT, URL + "/2026-03", session, text(" ", "", "")).andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void save_refusesAFutureMonth() throws Exception {
        YearMonth next = YearMonth.now(ZoneId.of("Europe/Sofia")).plusMonths(1);
        call(PUT, URL + "/" + next, newSession(), text("x", "", "")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("reflection.month.future"));
        call(GET, URL + "/soon", newSession(), null).andExpect(status().isBadRequest());
    }

    @Test
    void summary_collectsHabitsTasksGoalsAndMoodOfTheMonth() throws Exception {
        Cookie session = newSession();
        String today = LocalDate.now(ZoneId.of("Europe/Sofia")).toString();
        String month = today.substring(0, 7);
        TaskTestData.create(this, session, "{\"title\":\"Done\",\"horizon\":\"NONE\",\"status\":\"DONE\"}");
        TaskTestData.create(this, session, "{\"title\":\"Open\",\"horizon\":\"NONE\"}");
        String goal = TaskTestData.field(call(POST, "/api/v1/goals", session, "{\"title\":\"Climb\"}")
                .andReturn().getResponse().getContentAsString(), "id");
        call(POST, "/api/v1/goals/" + goal + "/complete", session, null).andExpect(status().isOk());
        call(PUT, "/api/v1/moods/2026-03-01", session, "{\"mood\":5}");
        call(PUT, "/api/v1/moods/2026-03-02", session, "{\"mood\":4}");
        call(PUT, "/api/v1/moods/2026-03-31", session, "{\"mood\":4,\"energy\":2}");
        call(PUT, "/api/v1/moods/2026-04-01", session, "{\"mood\":1}");

        call(GET, URL + "/" + month, session, null)
                .andExpect(jsonPath("$.summary.habitRates", hasSize(5)))
                .andExpect(jsonPath("$.summary.habitRates[0].rate").value(0))
                .andExpect(jsonPath("$.summary.tasksDone").value(1))
                .andExpect(jsonPath("$.summary.goalsCompleted[*].title", contains("Climb")));
        call(GET, URL + "/2026-03", session, null)
                .andExpect(jsonPath("$.summary.tasksDone").value(0))
                .andExpect(jsonPath("$.summary.goalsCompleted", hasSize(0)))
                .andExpect(jsonPath("$.summary.averageMood").value(4.3))
                .andExpect(jsonPath("$.summary.averageEnergy").value(2.0));
        call(GET, URL + "/2026-05", session, null).andExpect(jsonPath("$.summary.averageMood").value(nullValue()));
    }

    /** A task finished at 00:30 on 1 April in Sofia is still March in UTC. */
    @Test
    void tasksDone_usesDaysInTheUsersTimeZone() throws Exception {
        Cookie session = newSession();
        String id = TaskTestData.create(this, session, "{\"title\":\"Late\",\"horizon\":\"NONE\",\"status\":\"DONE\"}");
        jdbc.sql("UPDATE tasks SET completed_at = '2026-03-31T21:30:00Z' WHERE id = :id::uuid").param("id", id).update();

        call(GET, URL + "/2026-03", session, null).andExpect(jsonPath("$.summary.tasksDone").value(0));
        call(GET, URL + "/2026-04", session, null).andExpect(jsonPath("$.summary.tasksDone").value(1));
    }

    @Test
    void reflections_belongToOneUser() throws Exception {
        call(PUT, URL + "/2026-03", newSession(), text("Mine", "", "")).andExpect(status().isNoContent());
        call(GET, URL + "/2026-03", newSession(), null).andExpect(jsonPath("$.text.highlights").value(""));
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
    }
}
