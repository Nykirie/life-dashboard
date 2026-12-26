package com.lifedashboard.category;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import com.lifedashboard.task.TaskTestData;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;

class CategoryIntegrationTest extends ApiTestSupport {

    private String createCategory(Cookie session, String name) throws Exception {
        String json = call(POST, "/api/v1/categories", session,
                "{\"kind\":\"TASK\",\"name\":\"%s\",\"color\":\"#112233\"}".formatted(name))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        return TaskTestData.field(json, "id");
    }

    @Test
    void newUser_getsStarterCategories() throws Exception {
        Cookie session = newSession();

        call(GET, "/api/v1/categories?kind=TASK", session, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(9)))
                .andExpect(jsonPath("$[0].systemKey").value("TRAVEL"))
                .andExpect(jsonPath("$[0].event").value(true));
        call(GET, "/api/v1/categories?kind=EXPENSE", session, null).andExpect(jsonPath("$", hasSize(16)));
        call(GET, "/api/v1/categories?kind=INCOME", session, null).andExpect(jsonPath("$", hasSize(3)));
        call(GET, "/api/v1/categories", session, null).andExpect(jsonPath("$", hasSize(28)));
    }

    @Test
    void list_withoutSession_returns401() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/v1/categories"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void create_appendsAfterExistingOnes() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/categories", session, "{\"kind\":\"TASK\",\"name\":\"Reading\",\"color\":\"#AABBCC\",\"event\":true}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Reading"))
                .andExpect(jsonPath("$.event").value(true))
                .andExpect(jsonPath("$.sortOrder").value(9))
                .andExpect(jsonPath("$.usageCount").value(0));
    }

    @Test
    void create_expenseCategory_cannotBeAnEvent() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/categories", session, "{\"kind\":\"EXPENSE\",\"name\":\"Pets\",\"color\":\"#AABBCC\",\"event\":true}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.event").value(false));
    }

    @Test
    void create_withInvalidColorAndBlankName_returnsFieldErrors() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/categories", session, "{\"kind\":\"TASK\",\"name\":\" \",\"color\":\"red\"}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }

    @Test
    void create_duplicateNameIgnoringCase_returns409() throws Exception {
        Cookie session = newSession();
        createCategory(session, "Reading");

        call(POST, "/api/v1/categories", session, "{\"kind\":\"TASK\",\"name\":\"reading\",\"color\":\"#AABBCC\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("category.name.taken"));
    }

    @Test
    void create_nameClashingWithReadableSystemKey_returns409() throws Exception {
        Cookie session = newSession();

        call(POST, "/api/v1/categories", session, "{\"kind\":\"TASK\",\"name\":\"going out\",\"color\":\"#AABBCC\"}")
                .andExpect(status().isConflict());
    }

    @Test
    void create_sameNameInAnotherKind_isAllowed() throws Exception {
        Cookie session = newSession();
        createCategory(session, "Reading");

        call(POST, "/api/v1/categories", session, "{\"kind\":\"EXPENSE\",\"name\":\"Reading\",\"color\":\"#AABBCC\"}")
                .andExpect(status().isCreated());
    }

    @Test
    void update_changesOnlyTheGivenFields() throws Exception {
        Cookie session = newSession();
        String id = createCategory(session, "Reading");

        call(PATCH, "/api/v1/categories/" + id, session, "{\"color\":\"#FFFFFF\"}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Reading"))
                .andExpect(jsonPath("$.color").value("#FFFFFF"));
    }

    @Test
    void update_toANameInUse_returns409_butKeepingItsOwnNameIsFine() throws Exception {
        Cookie session = newSession();
        String reading = createCategory(session, "Reading");
        createCategory(session, "Gaming");

        call(PATCH, "/api/v1/categories/" + reading, session, "{\"name\":\"Gaming\"}").andExpect(status().isConflict());
        call(PATCH, "/api/v1/categories/" + reading, session, "{\"name\":\"Reading\"}").andExpect(status().isOk());
    }

    @Test
    void delete_detachesTasks_andReportsUsageBeforehand() throws Exception {
        Cookie session = newSession();
        String category = createCategory(session, "Reading");
        String task = TaskTestData.create(this, session,
                "{\"title\":\"Read\",\"horizon\":\"NONE\",\"categoryId\":\"%s\"}".formatted(category));

        call(GET, "/api/v1/categories?kind=TASK", session, null)
                .andExpect(jsonPath("$[?(@.id=='%s')].usageCount".formatted(category)).value(1));

        call(DELETE, "/api/v1/categories/" + category, session, null).andExpect(status().isNoContent());

        call(GET, "/api/v1/tasks/" + task, session, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.categoryId").doesNotExist());
    }

    @Test
    void reorder_setsNewOrder() throws Exception {
        Cookie session = newSession();
        String a = createCategory(session, "Alpha");
        String b = createCategory(session, "Beta");
        String body = call(GET, "/api/v1/categories?kind=TASK", session, null).andReturn().getResponse().getContentAsString();
        java.util.List<String> ids = new java.util.ArrayList<>(
                java.util.regex.Pattern.compile("\"id\":\"([^\"]+)\"").matcher(body).results().map(r -> r.group(1)).toList());
        ids.remove(b);
        ids.addFirst(b);

        call(PUT, "/api/v1/categories/order", session,
                "{\"kind\":\"TASK\",\"ids\":[%s]}".formatted(ids.stream().map(i -> "\"" + i + "\"").collect(java.util.stream.Collectors.joining(","))))
                .andExpect(status().isNoContent());

        call(GET, "/api/v1/categories?kind=TASK", session, null)
                .andExpect(jsonPath("$[0].id").value(b))
                .andExpect(jsonPath("$[1].id").value(ids.get(1)))
                .andExpect(jsonPath("$[10].id").value(a));
    }

    @Test
    void reorder_withIncompleteList_returns400() throws Exception {
        Cookie session = newSession();
        String a = createCategory(session, "Alpha");

        call(PUT, "/api/v1/categories/order", session, "{\"kind\":\"TASK\",\"ids\":[\"%s\"]}".formatted(a))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("category.order.incomplete"));
    }

    @Test
    void reorder_withUnknownOrDuplicateIds_returns404() throws Exception {
        Cookie session = newSession();
        String a = createCategory(session, "Alpha");

        call(PUT, "/api/v1/categories/order", session,
                "{\"kind\":\"TASK\",\"ids\":[\"%s\",\"%s\"]}".formatted(a, java.util.UUID.randomUUID()))
                .andExpect(status().isNotFound());
        call(PUT, "/api/v1/categories/order", session,
                "{\"kind\":\"TASK\",\"ids\":[\"%s\",\"%s\"]}".formatted(a, a)).andExpect(status().isNotFound());
    }

    @Test
    void anotherUsersCategory_returns404_forUpdateAndDelete() throws Exception {
        String foreign = createCategory(newSession(), "Private");
        Cookie other = newSession();

        call(PATCH, "/api/v1/categories/" + foreign, other, "{\"color\":\"#FFFFFF\"}")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("resource.notFound"));
        call(DELETE, "/api/v1/categories/" + foreign, other, null).andExpect(status().isNotFound());
    }
}
