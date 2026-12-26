package com.lifedashboard.task;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class TaskIntegrationTest extends ApiTestSupport {

    private static final String WEDNESDAY = "2026-12-09";

    private String day(Cookie session, String title, String date) throws Exception {
        return TaskTestData.create(this, session,
                "{\"title\":\"%s\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\"}".formatted(title, date));
    }

    private String firstCategoryId(Cookie session) throws Exception {
        String body = call(GET, "/api/v1/categories?kind=TASK", session, null).andReturn().getResponse()
                .getContentAsString();
        return TaskTestData.field(body, "id");
    }

    // --- create and BR-TASK-1 normalisation ---

    @Test
    void create_dayTask_storesDateAndTimeWithDefaults() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\" Call mom \",\"horizon\":\"DAY\",\"plannedDate\":\"2026-12-09\",\"startTime\":\"14:30\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Call mom"))
                .andExpect(jsonPath("$.plannedDate").value(WEDNESDAY))
                .andExpect(jsonPath("$.startTime").value("14:30:00"))
                .andExpect(jsonPath("$.status").value("TODO"))
                .andExpect(jsonPath("$.completedAt").doesNotExist());
    }

    @Test
    void create_weekTask_snapsToMonday_andDropsStartTime() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\"Plan\",\"horizon\":\"WEEK\",\"plannedDate\":\"2026-12-09\",\"startTime\":\"10:00\"}")
                .andExpect(jsonPath("$.plannedDate").value("2026-12-07"))
                .andExpect(jsonPath("$.startTime").doesNotExist());
    }

    @Test
    void create_weekTask_followsUsersSundayWeekStart() throws Exception {
        String email = createUser();
        Cookie session = loginCookie(email);
        call(PATCH, "/api/v1/me", session, "{\"weekStart\":\"SUNDAY\"}").andExpect(status().isOk());

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\"Plan\",\"horizon\":\"WEEK\",\"plannedDate\":\"2026-12-09\"}")
                .andExpect(jsonPath("$.plannedDate").value("2026-12-06"));
    }

    @Test
    void create_monthTask_snapsToFirstOfMonth() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\"Goal\",\"horizon\":\"MONTH\",\"plannedDate\":\"2026-12-20\"}")
                .andExpect(jsonPath("$.plannedDate").value("2026-12-01"));
    }

    @Test
    void create_inboxTask_hasNoDate_evenIfOneIsSent() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\"Someday\",\"horizon\":\"NONE\",\"plannedDate\":\"2026-12-09\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.plannedDate").doesNotExist());
    }

    @Test
    void create_doneTask_stampsCompletedAt() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session, "{\"title\":\"Done\",\"horizon\":\"NONE\",\"status\":\"DONE\"}")
                .andExpect(jsonPath("$.completedAt").value(notNullValue()));
    }

    @Test
    void create_blankTitleAndNegativeEstimate_returnFieldErrors() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session, "{\"title\":\"  \",\"horizon\":\"NONE\",\"estimatedMinutes\":-5}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }

    @Test
    void create_dayTaskWithoutDate_returns400() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session, "{\"title\":\"X\",\"horizon\":\"DAY\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("task.plannedDate.required"));
    }

    @Test
    void create_withAnotherUsersCategory_returns400() throws Exception {
        String foreignCategory = firstCategoryId(newSession());
        Cookie session = newSession();

        call(POST, "/api/v1/tasks", session,
                "{\"title\":\"X\",\"horizon\":\"NONE\",\"categoryId\":\"%s\"}".formatted(foreignCategory))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("task.category.invalid"));
    }

    @Test
    void create_withoutSession_returns401() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/v1/tasks/inbox"))
                .andExpect(status().isUnauthorized());
    }

    // --- update ---

    @Test
    void update_marksDoneAndBack_togglesCompletedAt() throws Exception {
        Cookie session = newSession();
        String id = day(session, "Walk", WEDNESDAY);

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"status\":\"DONE\"}")
                .andExpect(jsonPath("$.completedAt").value(notNullValue()));
        call(PATCH, "/api/v1/tasks/" + id, session, "{\"status\":\"TODO\"}")
                .andExpect(jsonPath("$.completedAt").doesNotExist());
    }

    @Test
    void update_absentFieldIsKept_explicitNullClears() throws Exception {
        Cookie session = newSession();
        String category = firstCategoryId(session);
        String id = TaskTestData.create(this, session,
                "{\"title\":\"T\",\"horizon\":\"NONE\",\"priority\":\"HIGH\",\"notes\":\"n\",\"categoryId\":\"%s\"}"
                        .formatted(category));

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"title\":\"T2\"}")
                .andExpect(jsonPath("$.priority").value("HIGH"))
                .andExpect(jsonPath("$.categoryId").value(category));
        call(PATCH, "/api/v1/tasks/" + id, session, "{\"priority\":null,\"categoryId\":null}")
                .andExpect(jsonPath("$.priority").doesNotExist())
                .andExpect(jsonPath("$.categoryId").doesNotExist())
                .andExpect(jsonPath("$.title").value("T2"))
                .andExpect(jsonPath("$.notes").value("n"));
    }

    @Test
    void update_dragToAnotherDay_changesDate() throws Exception {
        Cookie session = newSession();
        String id = day(session, "Drag me", WEDNESDAY);

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"plannedDate\":\"2026-12-11\"}")
                .andExpect(jsonPath("$.plannedDate").value("2026-12-11"))
                .andExpect(jsonPath("$.horizon").value("DAY"));
    }

    @Test
    void update_dragIntoWeekStrip_makesItWeekAndNormalises() throws Exception {
        Cookie session = newSession();
        String id = day(session, "Drag me", WEDNESDAY);

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"horizon\":\"WEEK\"}")
                .andExpect(jsonPath("$.horizon").value("WEEK"))
                .andExpect(jsonPath("$.plannedDate").value("2026-12-07"));
    }

    @Test
    void update_toInbox_clearsDateAndTime() throws Exception {
        Cookie session = newSession();
        String id = TaskTestData.create(this, session,
                "{\"title\":\"T\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"startTime\":\"09:00\"}".formatted(WEDNESDAY));

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"horizon\":\"NONE\"}")
                .andExpect(jsonPath("$.plannedDate").doesNotExist())
                .andExpect(jsonPath("$.startTime").doesNotExist());
    }

    @Test
    void update_inboxToDayWithoutDate_returns400() throws Exception {
        Cookie session = newSession();
        String id = TaskTestData.create(this, session, "{\"title\":\"T\",\"horizon\":\"NONE\"}");

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"horizon\":\"DAY\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("task.plannedDate.required"));
    }

    @Test
    void update_blankTitleOrNullStatus_returns400() throws Exception {
        Cookie session = newSession();
        String id = day(session, "T", WEDNESDAY);

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"title\":\" \"}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("task.title.required"));
        call(PATCH, "/api/v1/tasks/" + id, session, "{\"status\":null}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("task.status.required"));
    }

    @Test
    void update_withUnknownEnumValue_returns400() throws Exception {
        Cookie session = newSession();
        String id = day(session, "T", WEDNESDAY);

        call(PATCH, "/api/v1/tasks/" + id, session, "{\"status\":\"WHENEVER\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BAD_REQUEST"));
    }

    // --- queries ---

    @Test
    void range_returnsTasksInRange_sortedByTimeThenOrder_withNoTimeLast() throws Exception {
        Cookie session = newSession();
        day(session, "no time A", WEDNESDAY);
        TaskTestData.create(this, session,
                "{\"title\":\"late\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"startTime\":\"18:00\"}".formatted(WEDNESDAY));
        TaskTestData.create(this, session,
                "{\"title\":\"early\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"startTime\":\"08:00\"}".formatted(WEDNESDAY));
        day(session, "no time B", WEDNESDAY);
        day(session, "outside", "2026-12-20");

        call(GET, "/api/v1/tasks?from=2026-12-09&to=2026-12-09", session, null)
                .andExpect(jsonPath("$", hasSize(4)))
                .andExpect(jsonPath("$[0].title").value("early"))
                .andExpect(jsonPath("$[1].title").value("late"))
                .andExpect(jsonPath("$[2].title").value("no time A"))
                .andExpect(jsonPath("$[3].title").value("no time B"));
    }

    @Test
    void range_filtersByHorizonStatusAndCategory() throws Exception {
        Cookie session = newSession();
        String category = firstCategoryId(session);
        TaskTestData.create(this, session,
                "{\"title\":\"a\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"categoryId\":\"%s\"}".formatted(WEDNESDAY, category));
        TaskTestData.create(this, session,
                "{\"title\":\"b\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"status\":\"DONE\"}".formatted(WEDNESDAY));
        TaskTestData.create(this, session,
                "{\"title\":\"c\",\"horizon\":\"WEEK\",\"plannedDate\":\"%s\"}".formatted(WEDNESDAY));

        String range = "/api/v1/tasks?from=2026-12-07&to=2026-12-13";
        call(GET, range, session, null).andExpect(jsonPath("$", hasSize(3)));
        call(GET, range + "&horizon=WEEK", session, null).andExpect(jsonPath("$", hasSize(1)));
        call(GET, range + "&status=DONE", session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].title").value("b"));
        call(GET, range + "&categoryId=" + category, session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].title").value("a"));
        call(GET, range + "&horizon=DAY&horizon=WEEK", session, null).andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void range_withReversedOrHugeRange_returns400() throws Exception {
        Cookie session = newSession();

        call(GET, "/api/v1/tasks?from=2026-12-10&to=2026-12-09", session, null)
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("task.range.invalid"));
        call(GET, "/api/v1/tasks?from=2020-01-01&to=2026-12-09", session, null).andExpect(status().isBadRequest());
        call(GET, "/api/v1/tasks?from=2026-12-10", session, null).andExpect(status().isBadRequest());
    }

    @Test
    void range_doesNotLeakOtherUsersTasks() throws Exception {
        day(newSession(), "secret", WEDNESDAY);
        Cookie session = newSession();

        call(GET, "/api/v1/tasks?from=2026-12-09&to=2026-12-09", session, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void inbox_listsOnlyUndatedTasks() throws Exception {
        Cookie session = newSession();
        TaskTestData.create(this, session, "{\"title\":\"Someday\",\"horizon\":\"NONE\"}");
        day(session, "Dated", WEDNESDAY);

        call(GET, "/api/v1/tasks/inbox", session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].title").value("Someday"));
    }

    @Test
    void overdue_includesPastDayTasksAndFinishedPeriods_butNotDoneOrCurrentOnes() throws Exception {
        Cookie session = newSession();
        day(session, "yesterday", "2026-12-08");
        day(session, "today", WEDNESDAY);
        TaskTestData.create(this, session,
                "{\"title\":\"old but done\",\"horizon\":\"DAY\",\"plannedDate\":\"2026-12-01\",\"status\":\"DONE\"}");
        TaskTestData.create(this, session, "{\"title\":\"last week\",\"horizon\":\"WEEK\",\"plannedDate\":\"2026-12-02\"}");
        TaskTestData.create(this, session, "{\"title\":\"this week\",\"horizon\":\"WEEK\",\"plannedDate\":\"2026-12-09\"}");
        TaskTestData.create(this, session, "{\"title\":\"last month\",\"horizon\":\"MONTH\",\"plannedDate\":\"2026-11-15\"}");
        TaskTestData.create(this, session, "{\"title\":\"this month\",\"horizon\":\"MONTH\",\"plannedDate\":\"2026-12-15\"}");
        TaskTestData.create(this, session, "{\"title\":\"inbox\",\"horizon\":\"NONE\"}");

        call(GET, "/api/v1/tasks/overdue?date=" + WEDNESDAY, session, null)
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].title").value("last month"))
                .andExpect(jsonPath("$[1].title").value("last week"))
                .andExpect(jsonPath("$[2].title").value("yesterday"));
    }

    @Test
    void events_returnsOnlyTasksOfEventCategories_fromTheGivenDate() throws Exception {
        Cookie session = newSession();
        String eventCategory = firstCategoryId(session); // TRAVEL, is_event = true
        TaskTestData.create(this, session,
                "{\"title\":\"Trip\",\"horizon\":\"DAY\",\"plannedDate\":\"2026-12-20\",\"categoryId\":\"%s\"}".formatted(eventCategory));
        TaskTestData.create(this, session,
                "{\"title\":\"Past trip\",\"horizon\":\"DAY\",\"plannedDate\":\"2026-11-20\",\"categoryId\":\"%s\"}".formatted(eventCategory));
        day(session, "Plain", "2026-12-20");

        call(GET, "/api/v1/tasks/events?from=2026-12-01", session, null)
                .andExpect(jsonPath("$", hasSize(1))).andExpect(jsonPath("$[0].title").value("Trip"));
    }

    // --- actions ---

    @Test
    void moveToToday_setsDayHorizonAndTodayInUsersTimeZone() throws Exception {
        Cookie session = newSession();
        String id = TaskTestData.create(this, session, "{\"title\":\"Late\",\"horizon\":\"WEEK\",\"plannedDate\":\"2020-01-01\"}");
        String today = LocalDate.now(ZoneId.of("Europe/Sofia")).toString();

        call(POST, "/api/v1/tasks/" + id + "/move-to-today", session, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.horizon").value("DAY"))
                .andExpect(jsonPath("$.plannedDate").value(today));
    }

    @Test
    void duplicate_copiesFieldsButResetsStatus() throws Exception {
        Cookie session = newSession();
        String id = TaskTestData.create(this, session,
                "{\"title\":\"Gym\",\"horizon\":\"DAY\",\"plannedDate\":\"%s\",\"priority\":\"LOW\",\"status\":\"DONE\"}".formatted(WEDNESDAY));

        call(POST, "/api/v1/tasks/" + id + "/duplicate", session, null)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(org.hamcrest.Matchers.not(id)))
                .andExpect(jsonPath("$.title").value("Gym"))
                .andExpect(jsonPath("$.priority").value("LOW"))
                .andExpect(jsonPath("$.status").value("TODO"))
                .andExpect(jsonPath("$.completedAt").doesNotExist());
    }

    @Test
    void delete_removesTheTask() throws Exception {
        Cookie session = newSession();
        String id = day(session, "Bye", WEDNESDAY);

        call(DELETE, "/api/v1/tasks/" + id, session, null).andExpect(status().isNoContent());
        call(GET, "/api/v1/tasks/" + id, session, null).andExpect(status().isNotFound());
    }

    @Test
    void reorder_changesSortOrderWithinTheDay() throws Exception {
        Cookie session = newSession();
        String first = day(session, "first", WEDNESDAY);
        String second = day(session, "second", WEDNESDAY);

        call(PUT, "/api/v1/tasks/order", session, "{\"ids\":[\"%s\",\"%s\"]}".formatted(second, first))
                .andExpect(status().isNoContent());

        call(GET, "/api/v1/tasks?from=2026-12-09&to=2026-12-09", session, null)
                .andExpect(jsonPath("$[0].title").value("second"))
                .andExpect(jsonPath("$[1].title").value("first"));
    }

    @Test
    void reorder_withForeignOrUnknownId_returns404() throws Exception {
        String foreign = day(newSession(), "theirs", WEDNESDAY);
        Cookie session = newSession();
        String mine = day(session, "mine", WEDNESDAY);

        call(PUT, "/api/v1/tasks/order", session, "{\"ids\":[\"%s\",\"%s\"]}".formatted(mine, foreign))
                .andExpect(status().isNotFound());
        call(PUT, "/api/v1/tasks/order", session, "{\"ids\":[\"%s\"]}".formatted(UUID.randomUUID()))
                .andExpect(status().isNotFound());
    }

    // --- BR-GEN-1 ownership ---

    @Test
    void anotherUsersTask_returns404_forEveryOperation() throws Exception {
        String foreign = day(newSession(), "theirs", WEDNESDAY);
        Cookie session = newSession();
        String url = "/api/v1/tasks/" + foreign;

        call(GET, url, session, null).andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("resource.notFound"));
        call(PATCH, url, session, "{\"title\":\"mine now\"}").andExpect(status().isNotFound());
        call(DELETE, url, session, null).andExpect(status().isNotFound());
        call(POST, url + "/duplicate", session, null).andExpect(status().isNotFound());
        call(POST, url + "/move-to-today", session, null).andExpect(status().isNotFound());
    }

    @Test
    void missingTask_returns404() throws Exception {
        Cookie session = newSession();

        call(GET, "/api/v1/tasks/" + UUID.randomUUID(), session, null).andExpect(status().isNotFound());
    }
}
