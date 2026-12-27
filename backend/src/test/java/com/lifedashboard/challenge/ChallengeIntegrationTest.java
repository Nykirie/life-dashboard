package com.lifedashboard.challenge;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class ChallengeIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/challenges";

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));

    private String id(ResultActions result) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
    }

    /** The starter habits begin on the day the account is made, so only today can be ticked. */
    private void expectHabit(Cookie session, String key, boolean done) throws Exception {
        call(GET, "/api/v1/dashboard", session, null)
                .andExpect(jsonPath("$.habits[?(@.habit.systemKey == '%s')].done".formatted(key), contains(done)));
    }

    private String create(Cookie session, LocalDate start, int days, boolean strict) throws Exception {
        return call(POST, URL, session, """
                {"name":"75 days","startDate":"%s","durationDays":%d,"strict":%s,
                 "rules":[{"text":"Workout","habitKey":"WORKOUT"},{"text":"Eat well"}]}""".formatted(start, days, strict))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
    }

    private String check(String challenge, int rule, LocalDate date) {
        return URL + "/" + JsonPath.read(challenge, "$.id") + "/rules/"
                + JsonPath.read(challenge, "$.rules[" + rule + "].id") + "/checks/" + date;
    }

    @Test
    void aRuleWithAHabit_worksBothWays() throws Exception {
        Cookie session = newSession();
        String challenge = create(session, TODAY, 75, true);
        call(PUT, check(challenge, 1, TODAY), session, null).andExpect(status().isNoContent());
        call(POST, "/api/v1/workouts", session, "{\"kind\":\"RUN\",\"date\":\"%s\",\"title\":\"Run\",\"exercises\":[]}".formatted(TODAY));

        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.challenges[0].completedDays").value(1))
                .andExpect(jsonPath("$.challenges[0].dayNumber").value(1))
                .andExpect(jsonPath("$.challenges[0].status").value("ACTIVE"));

        call(DELETE, check(challenge, 0, TODAY), session, null).andExpect(status().isNoContent());
        expectHabit(session, "WORKOUT", false);
        call(PUT, check(challenge, 0, TODAY), session, null).andExpect(status().isNoContent());
        expectHabit(session, "WORKOUT", true);
    }

    @Test
    void aFailedChallenge_isClosed_andCanBeRestarted() throws Exception {
        Cookie session = newSession();
        String challenge = create(session, TODAY.minusDays(2), 75, true);
        String id = JsonPath.read(challenge, "$.id");
        call(GET, URL, session, null).andExpect(jsonPath("$[0].status").value("FAILED"));
        call(PUT, check(challenge, 1, TODAY), session, null).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("challenge.closed"));

        call(POST, URL + "/" + id + "/restart", session, null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.startDate").value(TODAY.toString())).andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.rules[*].text", contains("Workout", "Eat well")));
        call(GET, URL, session, null).andExpect(jsonPath("$[*].status", contains("ACTIVE")));
        call(DELETE, URL + "/" + id, session, null).andExpect(status().isNotFound());
    }

    @Test
    void several_canRunTogether() throws Exception {
        Cookie session = newSession();
        create(session, TODAY, 75, true);
        String second = create(session, TODAY, 30, false);
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.challenges[*].durationDays", contains(75, 30)));

        String url = URL + "/" + JsonPath.read(second, "$.id");
        call(DELETE, url, newSession(), null).andExpect(status().isNotFound());
        call(DELETE, url, session, null).andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$[*].durationDays", contains(75)));
    }

    @Test
    void aChange_keepsTheDaysOfTheRulesThatStay_andANewRuleCountsFromToday() throws Exception {
        Cookie session = newSession();
        LocalDate start = TODAY.minusDays(1);
        String challenge = call(POST, URL, session, """
                {"name":"Calm","startDate":"%s","durationDays":10,"strict":true,
                 "rules":[{"text":"No phone"},{"text":"Walk"}]}""".formatted(start))
                .andReturn().getResponse().getContentAsString();
        call(PUT, check(challenge, 0, start), session, null).andExpect(status().isNoContent());
        String url = URL + "/" + JsonPath.read(challenge, "$.id");
        String body = """
                {"name":"Calmer","startDate":"%s","durationDays":21,"strict":true,
                 "rules":[{"text":"Tea"},{"id":"%s","text":"No phone at night"}]}"""
                .formatted(start, JsonPath.<String>read(challenge, "$.rules[0].id"));

        call(PUT, url, newSession(), body).andExpect(status().isNotFound());
        call(PUT, url, session, body).andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Calmer"))
                .andExpect(jsonPath("$.durationDays").value(21))
                .andExpect(jsonPath("$.rules[*].text", contains("Tea", "No phone at night")))
                .andExpect(jsonPath("$.rules[0].countsFrom").value(TODAY.toString()))
                .andExpect(jsonPath("$.rules[1].doneDates", contains(start.toString())))
                .andExpect(jsonPath("$.completedDays").value(1));
        // The rule "Walk" is gone.
        call(PUT, check(challenge, 1, TODAY), session, null).andExpect(status().isNotFound());
        call(PUT, url, session, """
                {"name":"Calm","startDate":"%s","durationDays":10,"strict":true,"rules":[{"id":"%s","text":"Walk"}]}"""
                .formatted(start, JsonPath.<String>read(challenge, "$.rules[1].id"))).andExpect(status().isNotFound());
    }
}
