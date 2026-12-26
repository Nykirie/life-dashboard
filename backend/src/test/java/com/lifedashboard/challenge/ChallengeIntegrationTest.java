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
        call(POST, "/api/v1/workouts", session, "{\"date\":\"%s\",\"title\":\"Run\",\"exercises\":[]}".formatted(TODAY));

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
    void aNewChallenge_replacesTheOneBefore_butNotThoseOfOthers() throws Exception {
        Cookie session = newSession();
        Cookie other = newSession();
        create(other, TODAY, 10, false);
        String old = create(session, TODAY, 75, true);
        call(PUT, check(old, 1, TODAY), session, null).andExpect(status().isNoContent());
        String challenge = create(session, TODAY, 30, false);

        call(GET, URL, session, null).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(JsonPath.<String>read(challenge, "$.id")))
                .andExpect(jsonPath("$[0].rules[1].doneDates", hasSize(0)));
        call(PUT, check(old, 1, TODAY), session, null).andExpect(status().isNotFound());
        call(GET, URL, other, null).andExpect(jsonPath("$[0].durationDays").value(10));

        call(DELETE, URL + "/" + JsonPath.read(challenge, "$.id"), session, null).andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void abandoning_endsIt_andOthersCannotTouchIt() throws Exception {
        Cookie session = newSession();
        String challenge = create(session, TODAY.minusDays(5), 30, false);
        String url = URL + "/" + JsonPath.read(challenge, "$.id");
        call(PUT, check(challenge, 1, TODAY.minusDays(5)), session, null).andExpect(status().isNoContent());
        call(PUT, check(challenge, 1, TODAY), newSession(), null).andExpect(status().isNotFound());
        call(POST, url + "/abandon", newSession(), null).andExpect(status().isNotFound());

        call(POST, url + "/abandon", session, null).andExpect(jsonPath("$.status").value("ABANDONED"));
        call(PUT, check(challenge, 1, TODAY), session, null).andExpect(status().isConflict());
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.challenges", hasSize(0)));
    }
}
