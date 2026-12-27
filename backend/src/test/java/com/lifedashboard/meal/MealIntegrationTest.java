package com.lifedashboard.meal;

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
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class MealIntegrationTest extends ApiTestSupport {

    /** A Monday. */
    private static final String WEEK = "2026-03-02";
    private static final String SOUP = """
            {"name":"Soup","macros":{"calories":400,"protein":20},"ingredients":"Carrots\\n Onion \\n\\n"}""";

    private String id(ResultActions result) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
    }

    private void addRecipe(Cookie session, String recipe, String date, String servings, boolean eaten) throws Exception {
        call(POST, "/api/v1/meal-plan/entries", session, """
                {"date":"%s","mealType":"LUNCH","recipeId":"%s","servings":%s,"eaten":%s}"""
                .formatted(date, recipe, servings, eaten)).andExpect(status().isCreated());
    }

    private ResultActions week(Cookie session, String date) throws Exception {
        return call(GET, "/api/v1/meal-plan?weekStart=" + date, session, null).andExpect(status().isOk());
    }

    @Test
    void week_sumsPlannedAndEaten() throws Exception {
        Cookie session = newSession();
        String soup = id(call(POST, "/api/v1/recipes", session, SOUP).andExpect(status().isCreated()));
        addRecipe(session, soup, WEEK, "1.5", false);
        call(POST, "/api/v1/meal-plan/entries", session, """
                {"date":"2026-03-02","mealType":"SNACK","text":"Banana","servings":1,"eaten":true,"macros":{"calories":100}}""");
        call(PUT, "/api/v1/nutrition-targets", session, "{\"calories\":1800}").andExpect(status().isNoContent());

        week(session, "2026-03-05").andExpect(jsonPath("$.weekStart").value(WEEK))
                .andExpect(jsonPath("$.days", hasSize(7)))
                .andExpect(jsonPath("$.days[0].planned.calories").value(700.0))
                .andExpect(jsonPath("$.days[0].eaten.calories").value(100.0))
                .andExpect(jsonPath("$.days[0].planned.protein").value(30.0))
                .andExpect(jsonPath("$.targets.calories").value(1800));

        call(PUT, "/api/v1/nutrition-targets", session, "{}").andExpect(status().isNoContent());
        week(session, WEEK).andExpect(jsonPath("$.targets").value(nullValue()));
    }

    @Test
    void eatenAt_isKeptOnAnEdit_andGoneWhenUnticked() throws Exception {
        Cookie session = newSession();
        String url = "/api/v1/meal-plan/entries";
        String body = "{\"date\":\"2026-03-02\",\"mealType\":\"LUNCH\",\"text\":\"%s\",\"servings\":1,\"eaten\":%s}";
        call(POST, url, session, body.formatted("Soup", false)).andExpect(status().isCreated());
        String entry = JsonPath.read(week(session, WEEK)
                .andExpect(jsonPath("$.days[0].entries[0].eatenAt").value(nullValue()))
                .andReturn().getResponse().getContentAsString(), "$.days[0].entries[0].id");

        call(PUT, url + "/" + entry, session, body.formatted("Soup", true)).andExpect(status().isNoContent());
        String eatenAt = JsonPath.read(week(session, WEEK).andReturn().getResponse().getContentAsString(),
                "$.days[0].entries[0].eatenAt");
        call(PUT, url + "/" + entry, session, body.formatted("Big soup", true));
        week(session, WEEK).andExpect(jsonPath("$.days[0].entries[0].eatenAt").value(eatenAt));

        call(PUT, url + "/" + entry, session, body.formatted("Soup", false));
        week(session, WEEK).andExpect(jsonPath("$.days[0].entries[0].eatenAt").value(nullValue()));
    }

    @Test
    void copyPreviousWeek_addsUneatenCopies_andClearRemovesOnlyThatWeek() throws Exception {
        Cookie session = newSession();
        String soup = id(call(POST, "/api/v1/recipes", session, SOUP));
        addRecipe(session, soup, "2026-03-03", "1", true);

        call(POST, "/api/v1/meal-plan/copy-previous-week?weekStart=2026-03-09", session, null)
                .andExpect(status().isNoContent());
        week(session, "2026-03-09").andExpect(jsonPath("$.days[1].entries", hasSize(1)))
                .andExpect(jsonPath("$.days[1].entries[0].eaten").value(false));

        call(DELETE, "/api/v1/meal-plan?weekStart=2026-03-09", session, null).andExpect(status().isNoContent());
        week(session, "2026-03-09").andExpect(jsonPath("$.days[1].entries", hasSize(0)));
        week(session, WEEK).andExpect(jsonPath("$.days[1].entries", hasSize(1)));
    }

    @Test
    void shoppingList_joinsEqualLines() throws Exception {
        Cookie session = newSession();
        String soup = id(call(POST, "/api/v1/recipes", session, SOUP));
        String stew = id(call(POST, "/api/v1/recipes", session, "{\"name\":\"Stew\",\"ingredients\":\"onion\\nBeef\"}"));
        addRecipe(session, soup, WEEK, "1", false);
        addRecipe(session, stew, "2026-03-04", "1", false);

        call(GET, "/api/v1/meal-plan/shopping-list?weekStart=" + WEEK, session, null)
                .andExpect(jsonPath("$[*].text", contains("Carrots", "Onion", "Beef")))
                .andExpect(jsonPath("$[*].count", contains(1, 2, 1)));
    }

    @Test
    void deletingARecipe_keepsWhatWasPlannedWithIt() throws Exception {
        Cookie session = newSession();
        String soup = id(call(POST, "/api/v1/recipes", session, SOUP));
        addRecipe(session, soup, WEEK, "2", true);

        call(DELETE, "/api/v1/recipes/" + soup, session, null).andExpect(status().isNoContent());

        week(session, WEEK).andExpect(jsonPath("$.days[0].entries[0].name").value("Soup"))
                .andExpect(jsonPath("$.days[0].eaten.calories").value(800.0));
    }

    @Test
    void entry_needsARecipeOrAText_andRecipesAcceptOnlyWebLinks() throws Exception {
        Cookie session = newSession();
        String foreign = id(call(POST, "/api/v1/recipes", newSession(), SOUP));
        call(POST, "/api/v1/meal-plan/entries", session,
                "{\"date\":\"2026-03-02\",\"mealType\":\"SNACK\",\"text\":\" \",\"servings\":1,\"eaten\":false}")
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("meal.what.required"));
        call(POST, "/api/v1/meal-plan/entries", session, """
                {"date":"2026-03-02","mealType":"LUNCH","recipeId":"%s","servings":1,"eaten":false}""".formatted(foreign))
                .andExpect(status().isNotFound());
        call(DELETE, "/api/v1/recipes/" + foreign, session, null).andExpect(status().isNotFound());
        call(POST, "/api/v1/recipes", session, "{\"name\":\"X\",\"url\":\"javascript:alert(1)\"}")
                .andExpect(status().isBadRequest());
    }
}
