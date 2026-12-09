package com.lifedashboard.auth;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;

@AutoConfigureMockMvc
@TestPropertySource(properties = "app.registration.enabled=true")
class RegistrationEnabledIntegrationTest extends AuthTestSupport {

    private String body(String email, String password) {
        return "{\"email\":\"%s\",\"displayName\":\"New User\",\"password\":\"%s\"}".formatted(email, password);
    }

    @Test
    void config_reportsRegistrationEnabled() throws Exception {
        mockMvc.perform(get("/api/v1/auth/config")).andExpect(jsonPath("$.registrationEnabled").value(true));
    }

    @Test
    void register_createsAccountAndSignsIn() throws Exception {
        String email = "New-" + UUID.randomUUID() + "@Example.com";

        var result = mockMvc.perform(post("/api/v1/auth/register").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON).content(body(email, PASSWORD)))
                .andExpect(status().isCreated()).andReturn();
        Cookie session = result.getResponse().getCookie("SESSION");

        mockMvc.perform(get("/api/v1/me").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email.toLowerCase()))
                .andExpect(jsonPath("$.displayName").value("New User"));
    }

    @Test
    void register_withTakenEmail_returns409() throws Exception {
        String email = createUser();

        mockMvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(body(email, PASSWORD)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_TAKEN"));
    }

    @Test
    void register_withShortPasswordAndBadEmail_returnsFieldErrors() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content(body("not-an-email", "short")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }
}
