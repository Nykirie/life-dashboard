package com.lifedashboard.goal;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.FileTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class GoalIntegrationTest extends FileTestSupport {

    private static final String URL = "/api/v1/goals";

    private String create(Cookie session, String json) throws Exception {
        return id(call(POST, URL, session, json).andExpect(status().isCreated()));
    }

    @Test
    void create_trimsTextAndDropsTagsThatDifferOnlyInCase() throws Exception {
        call(POST, URL, newSession(), """
                {"title":"  Climb ","description":" ","tags":["Fun","fun "," Mountain"],"targetDate":"2027-06-01"}""")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Climb"))
                .andExpect(jsonPath("$.description").value(nullValue()))
                .andExpect(jsonPath("$.tags", contains("Fun", "Mountain")))
                .andExpect(jsonPath("$.targetDate").value("2027-06-01"))
                .andExpect(jsonPath("$.completedAt").value(nullValue()));
    }

    @Test
    void create_withoutTitle_returns400() throws Exception {
        call(POST, URL, newSession(), "{\"title\":\" \"}").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("title"));
    }

    @Test
    void list_putsNearestDatesFirstAndCompletedLast() throws Exception {
        Cookie session = newSession();
        String done = create(session, "{\"title\":\"Done\",\"targetDate\":\"2026-01-01\"}");
        create(session, "{\"title\":\"Someday\"}");
        create(session, "{\"title\":\"Later\",\"targetDate\":\"2027-09-01\"}");
        create(session, "{\"title\":\"Soon\",\"targetDate\":\"2027-02-01\"}");
        call(POST, URL + "/" + done + "/complete", session, null).andExpect(status().isOk());

        call(GET, URL, session, null)
                .andExpect(jsonPath("$[*].title", contains("Soon", "Later", "Someday", "Done")));
    }

    @Test
    void complete_setsToday_andReopenClearsIt() throws Exception {
        Cookie session = newSession();
        String id = create(session, "{\"title\":\"Read 12 books\"}");

        call(POST, URL + "/" + id + "/complete", session, null)
                .andExpect(jsonPath("$.completedAt").value(LocalDate.now(ZoneId.of("Europe/Sofia")).toString()));
        call(POST, URL + "/" + id + "/reopen", session, null)
                .andExpect(jsonPath("$.completedAt").value(nullValue()));
    }

    @Test
    void save_replacesEveryField() throws Exception {
        Cookie session = newSession();
        String id = create(session, "{\"title\":\"A\",\"description\":\"text\",\"tags\":[\"Fun\",\"Chill\"]}");

        call(PUT, URL + "/" + id, session, "{\"title\":\"B\",\"tags\":[\"Chill\",\"Good\"]}").andExpect(status().isOk());

        call(GET, URL, session, null)
                .andExpect(jsonPath("$[0].title").value("B"))
                .andExpect(jsonPath("$[0].description").value(nullValue()))
                .andExpect(jsonPath("$[0].tags", contains("Chill", "Good")));
    }

    @Test
    void image_isDeletedOnlyWhenNoGoalUsesItAnyMore() throws Exception {
        Cookie session = newSession();
        String image = uploadImage(session);
        String file = "/api/v1/files/" + image;
        String first = create(session, "{\"title\":\"A\",\"imageFileId\":\"%s\"}".formatted(image));
        String second = create(session, "{\"title\":\"B\",\"imageFileId\":\"%s\"}".formatted(image));

        call(PUT, URL + "/" + first, session, "{\"title\":\"A\"}").andExpect(status().isOk());
        call(GET, file, session, null).andExpect(status().isOk());

        call(DELETE, URL + "/" + second, session, null).andExpect(status().isNoContent());
        call(GET, file, session, null).andExpect(status().isNotFound());
    }

    @Test
    void steps_areAddedInOrderChangedAndRemoved() throws Exception {
        Cookie session = newSession();
        String goal = create(session, "{\"title\":\"Be fit\"}");
        String steps = URL + "/" + goal + "/steps";
        String stretch = id(call(POST, steps, session, "{\"text\":\" Stretch \",\"groupTitle\":\"Be flexible\"}")
                .andExpect(status().isCreated()));
        String run = id(call(POST, steps, session, "{\"text\":\"Run\",\"groupTitle\":\" \"}"));

        call(PUT, URL + "/steps/" + run, session, "{\"text\":\"Run 5 km\",\"done\":true}").andExpect(status().isOk());
        call(GET, URL, session, null)
                .andExpect(jsonPath("$[0].steps[*].text", contains("Stretch", "Run 5 km")))
                .andExpect(jsonPath("$[0].steps[*].groupTitle", contains("Be flexible", null)))
                .andExpect(jsonPath("$[0].steps[*].done", contains(false, true)));

        call(DELETE, URL + "/steps/" + stretch, session, null).andExpect(status().isNoContent());
        call(POST, URL + "/" + goal + "/complete", session, null)
                .andExpect(jsonPath("$.steps[*].text", contains("Run 5 km")));
        call(DELETE, URL + "/" + goal, session, null).andExpect(status().isNoContent());
        call(DELETE, URL + "/steps/" + run, session, null).andExpect(status().isNotFound());
    }

    @Test
    void otherUsersSteps_areNotFound() throws Exception {
        Cookie owner = newSession();
        Cookie other = newSession();
        String goal = create(owner, "{\"title\":\"Mine\"}");
        String step = id(call(POST, URL + "/" + goal + "/steps", owner, "{\"text\":\"x\"}"));

        call(POST, URL + "/" + goal + "/steps", other, "{\"text\":\"x\"}").andExpect(status().isNotFound());
        call(PUT, URL + "/steps/" + step, other, "{\"text\":\"x\"}").andExpect(status().isNotFound());
        call(DELETE, URL + "/steps/" + step, other, null).andExpect(status().isNotFound());
    }

    @Test
    void otherUsersGoalsAndImages_areNotFound() throws Exception {
        Cookie owner = newSession();
        Cookie other = newSession();
        String id = create(owner, "{\"title\":\"Mine\"}");
        String image = uploadImage(owner);

        call(PUT, URL + "/" + id, other, "{\"title\":\"X\"}").andExpect(status().isNotFound());
        call(POST, URL + "/" + id + "/complete", other, null).andExpect(status().isNotFound());
        call(DELETE, URL + "/" + id, other, null).andExpect(status().isNotFound());
        call(POST, URL, other, "{\"title\":\"X\",\"imageFileId\":\"%s\"}".formatted(image))
                .andExpect(status().isNotFound());
        call(GET, URL, other, null).andExpect(jsonPath("$.length()").value(0));
    }
}
