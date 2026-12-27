package com.lifedashboard.user;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

/** BR-GEN-6: the user can lock the days that are over. */
class PastDaysIntegrationTest extends ApiTestSupport {

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));
    private static final LocalDate YESTERDAY = TODAY.minusDays(1);
    private static final String BODY = "{\"waterMl\":2000,\"sleepHours\":8,\"stretchMinutes\":5}";

    private String read(HttpMethod method, String url, Cookie session, String json, String path) throws Exception {
        return JsonPath.read(call(method, url, session, json).andReturn().getResponse().getContentAsString(), path);
    }

    private void editPastDays(Cookie session, boolean on) throws Exception {
        call(PATCH, "/api/v1/me", session, "{\"editPastDays\":%s}".formatted(on)).andExpect(status().isOk())
                .andExpect(jsonPath("$.editPastDays").value(on));
    }

    private void expectLocked(Cookie session, HttpMethod method, String url, String json) throws Exception {
        call(method, url, session, json).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("date.past.notAllowed"));
    }

    @Test
    void pastDays_areOpenUntilTheUserLocksThem() throws Exception {
        Cookie session = newSession();
        call(GET, "/api/v1/me", session, null).andExpect(jsonPath("$.editPastDays").value(true));
        call(PUT, "/api/v1/moods/" + YESTERDAY, session, "{\"mood\":4}").andExpect(status().isOk());

        editPastDays(session, false);
        expectLocked(session, PUT, "/api/v1/moods/" + YESTERDAY, "{\"mood\":1}");
        expectLocked(session, PUT, "/api/v1/body/" + YESTERDAY, BODY);
        call(PUT, "/api/v1/moods/" + TODAY, session, "{\"mood\":3}").andExpect(status().isOk());
        call(PUT, "/api/v1/body/" + TODAY, session, BODY).andExpect(status().isOk());

        editPastDays(session, true);
        call(PUT, "/api/v1/moods/" + YESTERDAY, session, "{\"mood\":1}").andExpect(status().isOk());
    }

    @Test
    void height_isEmptyUntilEntered_andStaysOnOtherChanges() throws Exception {
        Cookie session = newSession();
        call(GET, "/api/v1/me", session, null).andExpect(jsonPath("$.heightCm").isEmpty());
        call(PATCH, "/api/v1/me", session, "{\"heightCm\":167}").andExpect(jsonPath("$.heightCm").value(167));
        editPastDays(session, true);
        call(GET, "/api/v1/me", session, null).andExpect(jsonPath("$.heightCm").value(167.0));
        call(PATCH, "/api/v1/me", session, "{\"heightCm\":16}").andExpect(status().isBadRequest());
    }

    @Test
    void lockedHabits_canBeTickedOnlyToday() throws Exception {
        Cookie session = newSession();
        String id = read(POST, "/api/v1/habits", session,
                "{\"name\":\"Tea\",\"icon\":\"T\",\"color\":\"#4d573c\",\"frequency\":\"DAILY\",\"startDate\":\"%s\"}"
                        .formatted(TODAY.minusDays(9)), "$.id");
        String logs = "/api/v1/habits/" + id + "/logs/";
        call(PUT, logs + YESTERDAY, session, null).andExpect(status().isNoContent());

        editPastDays(session, false);
        expectLocked(session, DELETE, logs + YESTERDAY, null);
        expectLocked(session, PUT, logs + YESTERDAY.minusDays(1), null);
        call(PUT, logs + TODAY, session, null).andExpect(status().isNoContent());
        call(DELETE, logs + TODAY, session, null).andExpect(status().isNoContent());
    }

    @Test
    void aWorkoutWrittenLater_isKept_butDoesNotTickALockedDay() throws Exception {
        Cookie session = newSession();
        List<String> workout = JsonPath.read(call(GET, "/api/v1/dashboard", session, null).andReturn().getResponse()
                .getContentAsString(), "$.habits[?(@.habit.systemKey == 'WORKOUT')].habit.id");
        call(PATCH, "/api/v1/habits/" + workout.getFirst(), session, "{\"startDate\":\"%s\"}".formatted(TODAY.minusDays(9)));
        editPastDays(session, false);

        call(POST, "/api/v1/workouts", session,
                "{\"kind\":\"RUN\",\"date\":\"%s\",\"title\":\"Run\",\"exercises\":[]}".formatted(YESTERDAY)).andExpect(status().isCreated());

        call(GET, "/api/v1/dashboard?date=" + YESTERDAY, session, null)
                .andExpect(jsonPath("$.habits[?(@.done == true)]", hasSize(0)));
    }

    @Test
    void lockedChallenges_canBeTickedOnlyToday() throws Exception {
        Cookie session = newSession();
        String challenge = call(POST, "/api/v1/challenges", session, """
                {"name":"Calm","startDate":"%s","durationDays":9,"strict":true,"rules":[{"text":"Tea"}]}"""
                .formatted(YESTERDAY)).andReturn().getResponse().getContentAsString();
        String checks = "/api/v1/challenges/" + JsonPath.read(challenge, "$.id") + "/rules/"
                + JsonPath.read(challenge, "$.rules[0].id") + "/checks/";
        editPastDays(session, false);

        expectLocked(session, PUT, checks + YESTERDAY, null);
        call(PUT, checks + TODAY, session, null).andExpect(status().isNoContent());
        call(GET, "/api/v1/challenges", session, null)
                .andExpect(jsonPath("$[0].rules[0].doneDates", contains(TODAY.toString())));
    }
}
