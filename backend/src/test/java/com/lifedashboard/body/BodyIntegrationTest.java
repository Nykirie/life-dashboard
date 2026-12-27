package com.lifedashboard.body;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class BodyIntegrationTest extends ApiTestSupport {

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));

    /** The starter habits begin on the day the account is made, so only today can be ticked. */
    private void expectHabit(Cookie session, String key, boolean done) throws Exception {
        call(GET, "/api/v1/dashboard", session, null)
                .andExpect(jsonPath("$.habits[?(@.habit.systemKey == '%s')].done".formatted(key), contains(done)));
    }

    @Test
    void save_ticksTheHabits_andTakesTheTickBack() throws Exception {
        Cookie session = newSession();
        String url = "/api/v1/body/" + TODAY;
        call(PUT, url, session, "{\"waterMl\":1750,\"sleepHours\":7.5,\"stretchMinutes\":0}").andExpect(status().isOk());
        expectHabit(session, "WATER", false);
        expectHabit(session, "SLEEP", false);
        expectHabit(session, "STRETCH", false);

        call(PUT, url, session, "{\"waterMl\":2000,\"sleepHours\":8,\"stretchMinutes\":10}")
                .andExpect(jsonPath("$.sleepHours").value(8));
        expectHabit(session, "WATER", true);
        expectHabit(session, "SLEEP", true);
        expectHabit(session, "STRETCH", true);

        call(PUT, url, session, "{\"waterMl\":250,\"stretchMinutes\":10}").andExpect(jsonPath("$.sleepHours").value(nullValue()));
        expectHabit(session, "WATER", false);
        expectHabit(session, "SLEEP", false);
        expectHabit(session, "STRETCH", true);
        call(GET, "/api/v1/body?from=%s&to=%s".formatted(TODAY.minusDays(6), TODAY), session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].waterMl").value(250));
    }

    @Test
    void aHabitTickedByHand_staysTicked() throws Exception {
        Cookie session = newSession();
        String habits = call(GET, "/api/v1/habits", session, null).andReturn().getResponse().getContentAsString();
        java.util.List<String> water = JsonPath.read(habits, "$[?(@.systemKey == 'WATER')].id");
        call(PUT, "/api/v1/habits/%s/logs/%s".formatted(water.getFirst(), TODAY), session, null)
                .andExpect(status().is2xxSuccessful());

        call(PUT, "/api/v1/body/" + TODAY, session, "{\"waterMl\":250,\"stretchMinutes\":0}").andExpect(status().isOk());

        expectHabit(session, "WATER", true);
    }

    @Test
    void save_beforeTheHabitStarted_keepsOnlyTheDay() throws Exception {
        Cookie session = newSession();
        LocalDate old = TODAY.minusDays(40);
        call(PUT, "/api/v1/body/" + old, session, "{\"waterMl\":2500,\"stretchMinutes\":0}").andExpect(status().isOk());
        call(GET, "/api/v1/habits/month?month=" + old.toString().substring(0, 7), session, null)
                .andExpect(jsonPath("$.habits", hasSize(0)));
    }

    @Test
    void measurements_keepOnlyWhatWasMeasured_andNothingRemovesTheDay() throws Exception {
        Cookie session = newSession();
        String url = "/api/v1/body/measurements";
        call(PUT, url + "/" + TODAY, session, "{\"weightKg\":61.4,\"waistCm\":70}").andExpect(status().isNoContent());
        call(PUT, url + "/" + TODAY.minusDays(7), session, "{\"weightKg\":62}").andExpect(status().isNoContent());
        call(GET, url, session, null).andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].weightKg").value(62.0))
                .andExpect(jsonPath("$[1].date").value(TODAY.toString()))
                .andExpect(jsonPath("$[1].weightKg").value(61.4))
                .andExpect(jsonPath("$[1].hipsCm").value(nullValue()));
        call(GET, url, newSession(), null).andExpect(jsonPath("$", hasSize(0)));

        call(PUT, url + "/" + TODAY, session, "{}").andExpect(status().isNoContent());
        call(GET, url, session, null).andExpect(jsonPath("$", hasSize(1)));

        call(PUT, url + "/" + TODAY, session, "{\"weightKg\":5}").andExpect(status().isBadRequest());
        call(PUT, url + "/" + TODAY.plusDays(1), session, "{\"weightKg\":61}").andExpect(status().isBadRequest());
    }

    @Test
    void save_refusesFutureDaysAndImpossibleValues() throws Exception {
        Cookie session = newSession();
        call(PUT, "/api/v1/body/" + TODAY.plusDays(1), session, "{\"waterMl\":1,\"stretchMinutes\":0}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("date.future.notAllowed"));
        call(PUT, "/api/v1/body/" + TODAY, session, "{\"waterMl\":-1,\"stretchMinutes\":0}")
                .andExpect(status().isBadRequest());
        call(PUT, "/api/v1/body/" + TODAY, session, "{\"waterMl\":0,\"sleepHours\":25,\"stretchMinutes\":0}")
                .andExpect(status().isBadRequest());
        call(GET, "/api/v1/body?from=2026-01-02&to=2026-01-01", session, null).andExpect(status().isBadRequest());
    }
}
