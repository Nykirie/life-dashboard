package com.lifedashboard.vision;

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
import org.junit.jupiter.api.Test;

class VisionIntegrationTest extends FileTestSupport {

    private static final String URL = "/api/v1/vision";

    private String section(Cookie session, String title) throws Exception {
        return id(call(POST, URL + "/sections", session, "{\"title\":\"%s\"}".formatted(title))
                .andExpect(status().isCreated()));
    }

    private String item(Cookie session, String section, String json) throws Exception {
        return id(call(POST, URL + "/sections/" + section + "/items", session, json).andExpect(status().isCreated()));
    }

    @Test
    void sectionsAndItems_areReturnedInOrder() throws Exception {
        Cookie session = newSession();
        String fit = section(session, "Be fit");
        String cook = section(session, "Learn to cook");
        item(session, fit, "{\"text\":\" Stretch \",\"groupTitle\":\"Be flexible\"}");
        String train = item(session, fit, "{\"text\":\"Train\",\"groupTitle\":\" \"}");

        call(PUT, URL + "/items/" + train, session, "{\"text\":\"Train\",\"done\":true}").andExpect(status().isOk());
        call(PUT, URL + "/sections/order", session, "{\"ids\":[\"%s\",\"%s\"]}".formatted(cook, fit))
                .andExpect(status().isNoContent());

        call(GET, URL, session, null)
                .andExpect(jsonPath("$.sections[*].title", contains("Learn to cook", "Be fit")))
                .andExpect(jsonPath("$.sections[1].items[*].text", contains("Stretch", "Train")))
                .andExpect(jsonPath("$.sections[1].items[0].groupTitle").value("Be flexible"))
                .andExpect(jsonPath("$.sections[1].items[1].groupTitle").value(nullValue()))
                .andExpect(jsonPath("$.sections[1].items[*].done", contains(false, true)));
    }

    @Test
    void reorder_mustListEverySection() throws Exception {
        Cookie session = newSession();
        String first = section(session, "A");
        section(session, "B");

        call(PUT, URL + "/sections/order", session, "{\"ids\":[\"%s\"]}".formatted(first))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("vision.order.incomplete"));
    }

    @Test
    void deleteSection_removesItsItemsAndImage() throws Exception {
        Cookie session = newSession();
        String image = uploadImage(session);
        String id = id(call(POST, URL + "/sections", session,
                "{\"title\":\"A\",\"imageFileId\":\"%s\"}".formatted(image)));
        String item = item(session, id, "{\"text\":\"x\"}");

        call(DELETE, URL + "/sections/" + id, session, null).andExpect(status().isNoContent());

        call(DELETE, URL + "/items/" + item, session, null).andExpect(status().isNotFound());
        call(GET, "/api/v1/files/" + image, session, null).andExpect(status().isNotFound());
    }

    @Test
    void boardImage_canBeSetReplacedAndRemoved() throws Exception {
        Cookie session = newSession();
        String first = uploadImage(session);
        String second = uploadImage(session);

        call(PUT, URL + "/board-image", session, "{\"fileId\":\"%s\"}".formatted(first))
                .andExpect(status().isNoContent());
        call(PUT, URL + "/board-image", session, "{\"fileId\":\"%s\"}".formatted(second))
                .andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$.boardImageFileId").value(second));
        call(GET, "/api/v1/files/" + first, session, null).andExpect(status().isNotFound());

        call(PUT, URL + "/board-image", session, "{\"fileId\":null}").andExpect(status().isNoContent());
        call(GET, URL, session, null).andExpect(jsonPath("$.boardImageFileId").value(nullValue()));
    }

    @Test
    void otherUsersVision_isNotFound() throws Exception {
        Cookie owner = newSession();
        Cookie other = newSession();
        String section = section(owner, "Mine");
        String item = item(owner, section, "{\"text\":\"x\"}");
        String image = uploadImage(owner);

        call(PUT, URL + "/sections/" + section, other, "{\"title\":\"X\"}").andExpect(status().isNotFound());
        call(POST, URL + "/sections/" + section + "/items", other, "{\"text\":\"x\"}").andExpect(status().isNotFound());
        call(PUT, URL + "/items/" + item, other, "{\"text\":\"x\"}").andExpect(status().isNotFound());
        call(DELETE, URL + "/items/" + item, other, null).andExpect(status().isNotFound());
        call(DELETE, URL + "/sections/" + section, other, null).andExpect(status().isNotFound());
        call(PUT, URL + "/board-image", other, "{\"fileId\":\"%s\"}".formatted(image)).andExpect(status().isNotFound());
    }
}
