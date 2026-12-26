package com.lifedashboard.dashboard;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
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
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class DashboardIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/dashboard";

    private String task(Cookie session, String title, String horizon, String date) throws Exception {
        return TaskTestData.create(this, session, "{\"title\":\"%s\",\"horizon\":\"%s\",\"plannedDate\":\"%s\"}"
                .formatted(title, horizon, date));
    }

    @Test
    void newUser_seesTodayWithStarterHabits() throws Exception {
        String today = LocalDate.now(ZoneId.of("Europe/Sofia")).toString();
        call(GET, URL, newSession(), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.date").value(today))
                .andExpect(jsonPath("$.today", hasSize(0)))
                .andExpect(jsonPath("$.habits", hasSize(5)))
                .andExpect(jsonPath("$.habitProgress.done").value(0))
                .andExpect(jsonPath("$.habitProgress.total").value(5))
                .andExpect(jsonPath("$.thought").doesNotExist());
    }

    @Test
    void tasks_areGroupedByPeriod() throws Exception {
        Cookie session = newSession();
        // Wednesday 2 December 2026: its week starts in November.
        task(session, "Late", "DAY", "2026-12-01");
        task(session, "Now", "DAY", "2026-12-02");
        task(session, "Later", "DAY", "2026-12-20");
        task(session, "Week", "WEEK", "2026-12-02");
        task(session, "Month", "MONTH", "2026-12-15");
        call(GET, URL + "?date=2026-12-02", session, null)
                .andExpect(jsonPath("$.overdue[*].title", contains("Late")))
                .andExpect(jsonPath("$.today[*].title", contains("Now")))
                .andExpect(jsonPath("$.thisWeek[*].title", contains("Week")))
                .andExpect(jsonPath("$.thisMonth[*].title", contains("Month")))
                .andExpect(jsonPath("$.monthDots[*].date", contains("2026-12-01", "2026-12-02", "2026-12-20")))
                .andExpect(jsonPath("$.monthDots[0].categoryColors", hasSize(1)));
    }

    @Test
    void weeklyHabit_hasACounter_andStaysOutOfTheDailyProgress() throws Exception {
        Cookie session = newSession();
        String today = LocalDate.now(ZoneId.of("Europe/Sofia")).toString();
        String json = call(POST, "/api/v1/habits", session,
                "{\"name\":\"Run\",\"icon\":\"*\",\"color\":\"#112233\",\"frequency\":\"WEEKLY_TARGET\",\"weeklyTarget\":3}")
                .andReturn().getResponse().getContentAsString();
        call(PUT, "/api/v1/habits/" + TaskTestData.field(json, "id") + "/logs/" + today, session, null)
                .andExpect(status().isNoContent());
        call(GET, URL, session, null)
                .andExpect(jsonPath("$.habits[5].done").value(true))
                .andExpect(jsonPath("$.habits[5].weekCount").value(1))
                .andExpect(jsonPath("$.habits[0].weekCount").doesNotExist())
                .andExpect(jsonPath("$.habitProgress.done").value(0))
                .andExpect(jsonPath("$.habitProgress.total").value(5));
    }

    @Test
    void dashboard_showsOnlyTheUsersOwnData() throws Exception {
        Cookie owner = newSession();
        task(owner, "Private", "DAY", "2026-12-02");
        call(PUT, "/api/v1/thoughts/2026-12-02", owner, "{\"text\":\"Mine\"}").andExpect(status().isOk());
        call(GET, URL + "?date=2026-12-02", owner, null).andExpect(jsonPath("$.thought").value("Mine"));
        call(GET, URL + "?date=2026-12-02", newSession(), null)
                .andExpect(jsonPath("$.today", hasSize(0)))
                .andExpect(jsonPath("$.monthDots", hasSize(0)))
                .andExpect(jsonPath("$.thought").doesNotExist());
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
        call(GET, URL + "?date=soon", owner, null).andExpect(status().isBadRequest());
    }
}
