package com.lifedashboard.habit;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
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
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

class HabitIntegrationTest extends ApiTestSupport {

    private static final String URL = "/api/v1/habits";

    /** Default time zone of a new user. */
    private static LocalDate today() {
        return LocalDate.now(ZoneId.of("Europe/Sofia"));
    }

    private String createHabit(Cookie session, String name, String extra) throws Exception {
        String json = call(POST, URL, session, """
                {"name":"%s","icon":"*","color":"#112233","frequency":"DAILY"%s}""".formatted(name, extra))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return TaskTestData.field(json, "id");
    }

    private String startingDaysAgo(Cookie session, String name, int days) throws Exception {
        return createHabit(session, name, ",\"startDate\":\"%s\"".formatted(today().minusDays(days)));
    }

    private void mark(Cookie session, String id, LocalDate date) throws Exception {
        call(PUT, URL + "/" + id + "/logs/" + date, session, null).andExpect(status().isNoContent());
    }

    private List<String> activeIds(Cookie session) throws Exception {
        String body = call(GET, URL, session, null).andReturn().getResponse().getContentAsString();
        return Pattern.compile("\"id\":\"([^\"]+)\"").matcher(body).results().map(r -> r.group(1)).toList();
    }

    private static String ids(List<String> ids) {
        return "{\"ids\":[%s]}".formatted(ids.stream().map(i -> '"' + i + '"').collect(Collectors.joining(",")));
    }

    @Test
    void newUser_getsFiveStarterHabits_startingToday() throws Exception {
        call(GET, URL, newSession(), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].systemKey", contains("WORKOUT", "STRETCH", "READ", "WATER", "SLEEP")))
                .andExpect(jsonPath("$[0].startDate").value(today().toString()));
    }

    @Test
    void starters_areAddedOnlyWhenThereAreNoHabits() throws Exception {
        Cookie session = newSession();
        call(POST, URL + "/starters", session, null).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(5)));
        for (String id : activeIds(session)) {
            call(DELETE, URL + "/" + id, session, null).andExpect(status().isNoContent());
        }
        call(GET, URL, session, null).andExpect(jsonPath("$", hasSize(0)));
        call(POST, URL + "/starters", session, null).andExpect(jsonPath("$", hasSize(5)));
    }

    @Test
    void anyEndpoint_withoutSession_returns401() throws Exception {
        mockMvc.perform(get(URL)).andExpect(status().isUnauthorized());
        mockMvc.perform(get(URL + "/month?month=2026-12")).andExpect(status().isUnauthorized());
    }

    @Test
    void create_weeklyHabit_needsATarget() throws Exception {
        Cookie session = newSession();
        String body = "{\"name\":\"Run\",\"icon\":\"*\",\"color\":\"#112233\",\"frequency\":\"WEEKLY_TARGET\"%s}";
        call(POST, URL, session, body.formatted(""))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("habit.weeklyTarget.required"));
        call(POST, URL, session, body.formatted(",\"weeklyTarget\":8"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        call(POST, URL, session, body.formatted(",\"weeklyTarget\":3"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.weeklyTarget").value(3))
                .andExpect(jsonPath("$.sortOrder").value(5));
    }

    @Test
    void create_withInvalidFields_returnsFieldErrors() throws Exception {
        call(POST, URL, newSession(), "{\"name\":\" \",\"icon\":\"*\",\"color\":\"red\",\"frequency\":\"DAILY\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }

    @Test
    void update_changesOnlyTheGivenFields_andDailyDropsTheTarget() throws Exception {
        Cookie session = newSession();
        String id = createHabit(session, "Run", "");
        call(PATCH, URL + "/" + id, session, "{\"frequency\":\"WEEKLY_TARGET\",\"weeklyTarget\":3}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Run"))
                .andExpect(jsonPath("$.weeklyTarget").value(3));
        call(PATCH, URL + "/" + id, session, "{\"frequency\":\"DAILY\"}")
                .andExpect(status().isOk()).andExpect(jsonPath("$.weeklyTarget").doesNotExist());
        call(PATCH, URL + "/" + id, session, "{\"name\":\"  \"}").andExpect(status().isBadRequest());
    }

    @Test
    void logs_areIdempotent_andCanBeRemoved() throws Exception {
        Cookie session = newSession();
        String id = startingDaysAgo(session, "Run", 5);
        mark(session, id, today());
        mark(session, id, today());
        mark(session, id, today().minusDays(1));
        call(GET, URL + "/" + id + "/stats", session, null).andExpect(jsonPath("$.currentStreak").value(2));

        call(DELETE, URL + "/" + id + "/logs/" + today(), session, null).andExpect(status().isNoContent());
        call(GET, URL + "/" + id + "/stats", session, null).andExpect(jsonPath("$.currentStreak").value(1));
    }

    @Test
    void logs_futureOrBeforeStart_return400() throws Exception {
        Cookie session = newSession();
        String id = startingDaysAgo(session, "Run", 1);
        call(PUT, URL + "/" + id + "/logs/" + today().plusDays(1), session, null)
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("date.future.notAllowed"));
        call(PUT, URL + "/" + id + "/logs/" + today().minusDays(2), session, null)
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("habit.log.beforeStart"));
        call(PUT, URL + "/" + id + "/logs/tomorrow", session, null).andExpect(status().isBadRequest());
    }

    @Test
    void archive_hidesTheHabitButKeepsItsHistory_andRestoreBringsItBack() throws Exception {
        Cookie session = newSession();
        String id = startingDaysAgo(session, "Run", 3);
        mark(session, id, today());
        call(POST, URL + "/" + id + "/archive", session, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.archivedAt").value(today().toString()));

        call(GET, URL, session, null).andExpect(jsonPath("$", hasSize(5)));
        call(GET, URL + "?includeArchived=true", session, null).andExpect(jsonPath("$", hasSize(6)));
        call(GET, URL + "/" + id + "/stats", session, null).andExpect(jsonPath("$.longestStreak").value(1));
        call(PUT, URL + "/" + id + "/logs/" + today().minusDays(1), session, null)
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("habit.archived"));

        call(POST, URL + "/" + id + "/restore", session, null)
                .andExpect(status().isOk()).andExpect(jsonPath("$.archivedAt").doesNotExist());
        call(GET, URL, session, null).andExpect(jsonPath("$[5].id").value(id));
    }

    @Test
    void delete_removesTheHistoryToo() throws Exception {
        Cookie session = newSession();
        String id = createHabit(session, "Run", "");
        mark(session, id, today());
        call(DELETE, URL + "/" + id, session, null).andExpect(status().isNoContent());
        call(GET, URL + "/year?year=" + today().getYear(), session, null).andExpect(jsonPath("$.totalDone").value(0));
    }

    @Test
    void reorder_needsEveryActiveHabit() throws Exception {
        Cookie session = newSession();
        List<String> ids = activeIds(session);
        call(PUT, URL + "/order", session, ids(ids.reversed())).andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$[0].systemKey").value("SLEEP"));

        call(PUT, URL + "/order", session, ids(ids.subList(0, 2)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("habit.order.incomplete"));
        call(PUT, URL + "/order", session, ids(List.of(UUID.randomUUID().toString()))).andExpect(status().isNotFound());
    }

    @Test
    void month_returnsDoneDatesRatesAndWeeks() throws Exception {
        Cookie session = newSession();
        // The previous month is always complete, so the numbers do not depend on the day the test runs.
        YearMonth month = YearMonth.from(today()).minusMonths(1);
        String id = createHabit(session, "Run", ",\"startDate\":\"%s\"".formatted(month.atDay(1)));
        for (int day = 1; day <= month.lengthOfMonth(); day++) {
            mark(session, id, month.atDay(day));
        }
        call(GET, URL + "/month?month=" + month, session, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.month").value(month.toString()))
                .andExpect(jsonPath("$.habits", hasSize(1)))
                .andExpect(jsonPath("$.habits[0].doneDates", hasSize(month.lengthOfMonth())))
                .andExpect(jsonPath("$.habits[0].monthRate").value(100))
                .andExpect(jsonPath("$.habits[0].longestStreak").value(month.lengthOfMonth()))
                .andExpect(jsonPath("$.weeks[0].start").value(month.atDay(1).toString()))
                .andExpect(jsonPath("$.weeks[0].rates['%s']".formatted(id)).value(100))
                .andExpect(jsonPath("$.overallRate").value(100));
        call(GET, URL + "/month?month=nope", session, null).andExpect(status().isBadRequest());
    }

    @Test
    void year_countsDonePerfectAndActiveDays() throws Exception {
        Cookie session = newSession();
        List<String> ids = activeIds(session);
        mark(session, ids.get(0), today());
        String url = URL + "/year?year=" + today().getYear();
        int last = today().getDayOfYear() - 1;
        call(GET, url, session, null)
                .andExpect(jsonPath("$.days", hasSize(today().getDayOfYear())))
                .andExpect(jsonPath("$.days[%d].done".formatted(last)).value(1))
                .andExpect(jsonPath("$.days[%d].planned".formatted(last)).value(5))
                .andExpect(jsonPath("$.activeDays").value(1))
                .andExpect(jsonPath("$.perfectDays").value(0));
        for (String id : ids) {
            mark(session, id, today());
        }
        call(GET, url, session, null)
                .andExpect(jsonPath("$.totalDone").value(5)).andExpect(jsonPath("$.perfectDays").value(1));
        call(GET, URL + "/year?year=1", session, null).andExpect(status().isBadRequest());
    }

    @Test
    void stats_covers365DaysAnd12Months() throws Exception {
        Cookie session = newSession();
        String id = startingDaysAgo(session, "Run", 3);
        mark(session, id, today());
        call(GET, URL + "/" + id + "/stats", session, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.heatmap", hasSize(365)))
                .andExpect(jsonPath("$.heatmap[364].done").value(true))
                .andExpect(jsonPath("$.monthlyRates", hasSize(12)))
                .andExpect(jsonPath("$.rate7").value(25))
                .andExpect(jsonPath("$.rate365").value(25));
    }

    @Test
    void anotherUsersHabit_returns404_everywhere() throws Exception {
        String foreign = URL + "/" + createHabit(newSession(), "Private", "");
        Cookie other = newSession();
        call(PATCH, foreign, other, "{\"name\":\"Mine\"}").andExpect(status().isNotFound());
        call(DELETE, foreign, other, null).andExpect(status().isNotFound());
        call(POST, foreign + "/archive", other, null).andExpect(status().isNotFound());
        call(POST, foreign + "/restore", other, null).andExpect(status().isNotFound());
        call(PUT, foreign + "/logs/" + today(), other, null).andExpect(status().isNotFound());
        call(DELETE, foreign + "/logs/" + today(), other, null).andExpect(status().isNotFound());
        call(GET, foreign + "/stats", other, null).andExpect(status().isNotFound());
    }
}
