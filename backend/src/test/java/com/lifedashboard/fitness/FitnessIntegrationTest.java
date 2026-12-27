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
                {"kind":"GYM","date":"%s","title":"Legs","planId":%s,"durationMinutes":60,"exercises":[%s]}"""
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
    void stretchClass_ticksStretching_evenWhenTheMinutesByHandAreZero() throws Exception {
        Cookie session = newSession();
        String stretching = id(call(POST, "/api/v1/workouts", session,
                workout(TODAY, null, "").replace("GYM", "STRETCH")).andExpect(status().isCreated()));
        expectHabit(session, "STRETCH", true);
        call(PUT, "/api/v1/body/" + TODAY, session, "{\"waterMl\":500,\"sleepHours\":null,\"stretchMinutes\":0}")
                .andExpect(status().isOk());
        expectHabit(session, "STRETCH", true);
        call(DELETE, "/api/v1/workouts/" + stretching, session, null).andExpect(status().isNoContent());
        expectHabit(session, "STRETCH", false);
    }

    @Test
    void run_keepsItsDistance() throws Exception {
        Cookie session = newSession();
        String run = "{\"kind\":\"RUN\",\"date\":\"%s\",\"title\":\"Run\",\"distanceKm\":%s,\"exercises\":[]}";
        call(POST, "/api/v1/workouts", session, run.formatted(TODAY, "5.25")).andExpect(status().isCreated())
                .andExpect(jsonPath("$.kind").value("RUN")).andExpect(jsonPath("$.distanceKm").value(5.25));
        call(POST, "/api/v1/workouts", session, run.formatted(TODAY, "0")).andExpect(status().isBadRequest());
    }

    @Test
    void trainingDays_belongToAProgram_andGoWithIt() throws Exception {
        Cookie session = newSession();
        Cookie other = newSession();
        call(POST, "/api/v1/workout-plans", session, LEGS).andExpect(status().isCreated());
        String coach = id(call(POST, "/api/v1/training-programs", session, "{\"name\":\"New\",\"notes\":\"From a coach\"}")
                .andExpect(status().isCreated()).andExpect(jsonPath("$.notes").value("From a coach"))
                .andExpect(jsonPath("$.enabled").value(true)));
        String program = "/api/v1/training-programs/" + coach;
        call(PUT, program, session, "{\"name\":\"New\",\"enabled\":false}").andExpect(jsonPath("$.enabled").value(false));
        call(PUT, program, session, "{\"name\":\"New\"}").andExpect(jsonPath("$.enabled").value(false));
        String day = "{\"name\":\"Upper\",\"exercises\":[],\"programId\":\"%s\"}".formatted(coach);
        call(POST, "/api/v1/workout-plans", other, day).andExpect(status().isNotFound());
        call(DELETE, "/api/v1/training-programs/" + coach, other, null).andExpect(status().isNotFound());
        call(POST, "/api/v1/workout-plans", session, day).andExpect(status().isCreated())
                .andExpect(jsonPath("$.programId").value(coach));
        call(GET, "/api/v1/training-programs", session, null).andExpect(jsonPath("$[*].name", contains("My program", "New")));

        call(DELETE, "/api/v1/training-programs/" + coach, session, null).andExpect(status().isNoContent());

        call(GET, "/api/v1/workout-plans", session, null).andExpect(jsonPath("$[*].name", contains("Lower body")));
    }

    @Test
    void theUsualWeek_canBeWrittenAndChanged() throws Exception {
        Cookie session = newSession();
        Cookie other = newSession();
        String body = """
                {"item":{"kind":"CLASS","title":"Ann","startTime":%s},"regular":true,"weekdays":[%s]}""";
        String slot = id(call(POST, "/api/v1/training-slots", session, body.formatted("\"12:00\"", "\"MONDAY\",\"FRIDAY\""))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.item.startTime").value("12:00")));
        call(PUT, "/api/v1/training-slots/" + slot, other, body.formatted("null", "\"SUNDAY\"")).andExpect(status().isNotFound());
        call(PUT, "/api/v1/training-slots/" + slot, session, body.formatted("null", "")).andExpect(status().isBadRequest());
        call(PUT, "/api/v1/training-slots/" + slot, session, body.formatted("null", "\"FRIDAY\"")).andExpect(status().isOk());

        call(GET, "/api/v1/training-slots", session, null).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].item.startTime").value(nullValue()))
                .andExpect(jsonPath("$[0].weekdays", contains("FRIDAY")));
        call(DELETE, "/api/v1/training-slots/" + slot, session, null).andExpect(status().isNoContent());
        call(GET, "/api/v1/training-slots", session, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void musclesOfAnExercise_areChosenOnceForItsName() throws Exception {
        Cookie session = newSession();
        String body = "{\"name\":\"%s\",\"muscles\":[%s]}";
        String path = "/api/v1/exercise-muscles";
        call(PUT, path, session, body.formatted("Squat", "\"CORE\",\"BICEPS\"")).andExpect(status().isOk())
                .andExpect(jsonPath("$.muscles", contains("BICEPS", "CORE")));
        call(PUT, path, session, body.formatted(" squat ", "\"CORE\",\"GLUTES\"")).andExpect(status().isOk());
        call(PUT, path, session, body.formatted(" ", "")).andExpect(status().isBadRequest());

        call(GET, path, session, null).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Squat"))
                .andExpect(jsonPath("$[0].muscles", contains("GLUTES", "CORE")));
        call(GET, path, newSession(), null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void exercises_areAddedAndDeletedOneByOne() throws Exception {
        Cookie session = newSession();
        String path = "/api/v1/exercises";
        String body = """
                {"name":"%s","translation":%s,"muscles":["GLUTES","CORE"],"equipment":"BARBELL","sets":%d,"reps":10,
                 "unit":"REPS"}""";
        String id = id(call(POST, path, session, body.formatted("Hip thrust", "\"Хип тръст\"", 4))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.mainMuscle").value("GLUTES")));
        call(POST, path, session, body.formatted("хип тръст", "null", 3)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("exercise.taken"));
        call(POST, path, session, body.formatted("Squat", "null", 0)).andExpect(status().isBadRequest());
        call(POST, path, session, body.formatted("Squat", "null", 3)).andExpect(status().isCreated());

        call(DELETE, path + "/" + id, newSession(), null).andExpect(status().isNotFound());
        call(DELETE, path + "/" + id, session, null).andExpect(status().isNoContent());
        call(GET, path, session, null).andExpect(jsonPath("$[*].name", contains("Squat")));
        call(POST, path, session, body.formatted("Хип тръст", "null", 3)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Hip thrust"));
    }

    @Test
    void trainingNames_haveOneTranslationEach() throws Exception {
        Cookie session = newSession();
        String body = "{\"name\":\"%s\",\"translation\":\"%s\"}";
        String path = "/api/v1/training-names";
        call(PUT, path, session, body.formatted("Клек", "Squat")).andExpect(status().isNoContent());
        call(PUT, path, session, body.formatted("Клек с щанга", "squat ")).andExpect(status().isConflict());
        call(PUT, path, session, body.formatted("клек", "Back squat")).andExpect(status().isNoContent());
        call(PUT, path, session, body.formatted(" ", "Row")).andExpect(status().isBadRequest());
        call(GET, path, session, null).andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Клек")).andExpect(jsonPath("$[0].translation").value("Back squat"));
        call(GET, path, newSession(), null).andExpect(jsonPath("$", hasSize(0)));

        call(PUT, path, session, body.formatted("Клек", " ")).andExpect(status().isNoContent());
        call(PUT, path, session, body.formatted("Клек", "")).andExpect(status().isNoContent());
        call(GET, path, session, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void workout_keepsItsMuscles_orThatNoneWereChosen() throws Exception {
        Cookie session = newSession();
        String body = "{\"kind\":\"CLASS\",\"date\":\"" + TODAY + "\",\"title\":\"Ann\",\"muscles\":%s,\"exercises\":[]}";
        String id = id(call(POST, "/api/v1/workouts", session, body.formatted("[\"CORE\",\"LATS\",\"CORE\"]"))
                .andExpect(status().isCreated()));
        String range = "/api/v1/workouts?from=%s&to=%s".formatted(TODAY, TODAY);
        call(GET, range, session, null).andExpect(jsonPath("$[0].muscles", contains("LATS", "CORE")));
        call(PUT, "/api/v1/workouts/" + id, session, body.formatted("[]")).andExpect(status().isOk());
        call(GET, range, session, null).andExpect(jsonPath("$[0].muscles", hasSize(0)));
        call(PUT, "/api/v1/workouts/" + id, session, body.formatted("null")).andExpect(status().isOk());
        call(GET, range, session, null).andExpect(jsonPath("$[0].muscles").value(nullValue()));
        call(PUT, "/api/v1/workouts/" + id, session, body.formatted("[\"EARS\"]")).andExpect(status().isBadRequest());
    }

    @Test
    void aDay_keepsWhatWasChosen_andMayBeForRest() throws Exception {
        Cookie session = newSession();
        String url = "/api/v1/training-days/" + TODAY;
        String range = "/api/v1/training-days?from=%s&to=%s".formatted(TODAY, TODAY);
        call(GET, range, session, null).andExpect(jsonPath("$", hasSize(0)));
        call(PUT, url, session, "{\"items\":[{\"kind\":\"RUN\"},{\"kind\":\"CLASS\",\"title\":\"Ann\",\"startTime\":\"17:30\"}]}")
                .andExpect(status().isOk());
        call(GET, range, session, null).andExpect(jsonPath("$[0].items[*].kind", contains("RUN", "CLASS")))
                .andExpect(jsonPath("$[0].items[1].startTime").value("17:30"));
        call(PUT, url, session, "{\"items\":[]}").andExpect(status().isOk());
        call(GET, range, session, null).andExpect(jsonPath("$[0].items", hasSize(0)));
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
