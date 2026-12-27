package com.lifedashboard.fitness;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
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

class FitnessIntegrationTest extends ApiTestSupport {

    private static final String LEGS = """
            {"name":"Lower body","exercises":[{"name":"Squat","sets":4,"reps":12},{"name":"Lunge","sets":3,"reps":15}]}""";

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));

    private String id(ResultActions result) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
    }

    /** The starter habits begin on the day the account is made, so only today can be ticked. */
    private void expectHabit(Cookie session, String key, boolean done) throws Exception {
        call(GET, "/api/v1/dashboard", session, null)
                .andExpect(jsonPath("$.habits[?(@.habit.systemKey == '%s')].done".formatted(key), contains(done)));
    }

    private String workout(LocalDate date, String planId, String exercises) {
        return """
                {"date":"%s","title":"Legs","planId":%s,"durationMinutes":60,"exercises":[%s]}"""
                .formatted(date, planId == null ? "null" : "\"" + planId + "\"", exercises);
    }

    @Test
    void plans_keepTheirOrder_andCanBeRewritten() throws Exception {
        Cookie session = newSession();
        String first = id(call(POST, "/api/v1/workout-plans", session, LEGS).andExpect(status().isCreated()));
        call(POST, "/api/v1/workout-plans", session, "{\"name\":\"Upper body\",\"exercises\":[]}");
        call(PUT, "/api/v1/workout-plans/" + first, session,
                "{\"name\":\"Legs\",\"exercises\":[{\"name\":\"Lunge\",\"sets\":2,\"reps\":10}]}").andExpect(status().isOk());

        call(GET, "/api/v1/workout-plans", session, null)
                .andExpect(jsonPath("$[*].name", contains("Legs", "Upper body")))
                .andExpect(jsonPath("$[0].exercises", hasSize(1)))
                .andExpect(jsonPath("$[0].exercises[0].name").value("Lunge"));
    }

    @Test
    void plans_haveWeekdays_thatCanChange() throws Exception {
        Cookie session = newSession();
        String body = "{\"name\":\"Legs\",\"exercises\":[{\"name\":\"Lunge\",\"sets\":2,\"reps\":10},{\"name\":\"Squat\",\"sets\":4,\"reps\":12}],\"weekdays\":[%s]}";
        String plan = id(call(POST, "/api/v1/workout-plans", session, body.formatted("\"THURSDAY\",\"MONDAY\""))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.weekdays", contains("MONDAY", "THURSDAY"))));
        call(PUT, "/api/v1/workout-plans/" + plan, session, body.formatted("\"THURSDAY\",\"SUNDAY\""))
                .andExpect(status().isOk());

        call(GET, "/api/v1/workout-plans", session, null)
                .andExpect(jsonPath("$[0].weekdays", contains("THURSDAY", "SUNDAY")))
                .andExpect(jsonPath("$[0].exercises", hasSize(2)));
        call(PUT, "/api/v1/workout-plans/" + plan, session, body.formatted("\"SOMEDAY\""))
                .andExpect(status().isBadRequest());
    }

    @Test
    void workout_ticksTheHabitUntilTheLastOneOfTheDayIsGone() throws Exception {
        Cookie session = newSession();
        String a = id(call(POST, "/api/v1/workouts", session, workout(TODAY, null, "")).andExpect(status().isCreated()));
        String b = id(call(POST, "/api/v1/workouts", session, workout(TODAY, null, "")));
        expectHabit(session, "WORKOUT", true);
        call(DELETE, "/api/v1/workouts/" + a, session, null).andExpect(status().isNoContent());
        expectHabit(session, "WORKOUT", true);
        call(PUT, "/api/v1/workouts/" + b, session, workout(TODAY.minusDays(1), null, "")).andExpect(status().isOk());
        expectHabit(session, "WORKOUT", false);
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.workedOut").value(false));
    }

    @Test
    void progress_joinsNamesAndSumsTheDay() throws Exception {
        Cookie session = newSession();
        call(POST, "/api/v1/workouts", session, workout(TODAY.minusDays(7), null,
                "{\"name\":\"Squat\",\"sets\":4,\"reps\":10,\"weightKg\":40}"));
        call(POST, "/api/v1/workouts", session, workout(TODAY, null,
                "{\"name\":\"squat\",\"sets\":1,\"reps\":10,\"weightKg\":50},{\"name\":\"squat\",\"sets\":1,\"reps\":20,\"weightKg\":30}"));

        call(GET, "/api/v1/workouts/progress", session, null)
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].points[*].maxWeightKg", contains(40.0, 50.0)))
                .andExpect(jsonPath("$[0].points[1].volume").value(1100.0));
    }

    @Test
    void deletingAPlan_keepsItsWorkouts() throws Exception {
        Cookie session = newSession();
        String plan = id(call(POST, "/api/v1/workout-plans", session, LEGS));
        call(POST, "/api/v1/workouts", session, workout(TODAY, plan, "")).andExpect(status().isCreated());

        call(DELETE, "/api/v1/workout-plans/" + plan, session, null).andExpect(status().isNoContent());

        call(GET, "/api/v1/workouts?from=%s&to=%s".formatted(TODAY, TODAY), session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].planId").value(nullValue()));
    }

    @Test
    void anotherUsersRecords_areNotFound() throws Exception {
        Cookie owner = newSession();
        Cookie other = newSession();
        String plan = id(call(POST, "/api/v1/workout-plans", owner, LEGS));
        String workout = id(call(POST, "/api/v1/workouts", owner, workout(TODAY, plan, "")));
        String stretch = id(call(POST, "/api/v1/stretches", owner, "{\"name\":\"Cobra\",\"areas\":[\"CORE\"]}"));

        call(POST, "/api/v1/workouts", other, workout(TODAY, plan, "")).andExpect(status().isNotFound());
        call(DELETE, "/api/v1/workout-plans/" + plan, other, null).andExpect(status().isNotFound());
        call(DELETE, "/api/v1/workouts/" + workout, other, null).andExpect(status().isNotFound());
        call(DELETE, "/api/v1/stretches/" + stretch, other, null).andExpect(status().isNotFound());
        call(GET, "/api/v1/stretches", other, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void stretches_areListedByName() throws Exception {
        Cookie session = newSession();
        call(POST, "/api/v1/stretches", session, "{\"name\":\"Twist\",\"areas\":[\"CORE\",\"NECK\"]}").andExpect(status().isCreated());
        String cobra = id(call(POST, "/api/v1/stretches", session, "{\"name\":\"Cobra\",\"areas\":[]}"));
        call(PUT, "/api/v1/stretches/" + cobra, session, "{\"name\":\"Cobra\",\"benefits\":\"Back\",\"areas\":[\"CORE\"]}")
                .andExpect(status().isOk());
        call(GET, "/api/v1/stretches", session, null).andExpect(jsonPath("$[*].name", contains("Cobra", "Twist")))
                .andExpect(jsonPath("$[1].areas", contains("NECK", "CORE")));
    }

    @Test
    void workout_refusesFutureDaysAndEmptyNames() throws Exception {
        Cookie session = newSession();
        call(POST, "/api/v1/workouts", session, workout(TODAY.plusDays(1), null, "")).andExpect(status().isBadRequest());
        call(POST, "/api/v1/workouts", session, workout(TODAY, null, "{\"name\":\" \",\"sets\":1,\"reps\":1}"))
                .andExpect(status().isBadRequest());
    }
}
