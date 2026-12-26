package com.lifedashboard.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasItems;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.springframework.http.HttpMethod.PATCH;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class AuthIntegrationTest extends ApiTestSupport {

    @Test
    void register_doesNotExist() throws Exception {
        mockMvc.perform(post("/api/v1/auth/register").with(csrf()).cookie(newSession())
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void login_withValidCredentials_startsSession() throws Exception {
        String email = createUser();

        var result = postLogin(email, PASSWORD).andExpect(status().isNoContent()).andReturn();
        Cookie session = result.getResponse().getCookie("SESSION");

        assertThat(session).isNotNull();
        mockMvc.perform(get("/api/v1/me").cookie(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.locale").value("en"))
                .andExpect(jsonPath("$.timeZone").value("Europe/Sofia"))
                .andExpect(jsonPath("$.weekStart").value("MONDAY"))
                .andExpect(jsonPath("$.currency").value("EUR"))
                .andExpect(jsonPath("$.enabledModules", hasSize(10)));
    }

    @Test
    void login_isCaseInsensitiveOnEmail() throws Exception {
        String email = createUser();

        postLogin(email.toUpperCase(), PASSWORD).andExpect(status().isNoContent());
    }

    @Test
    void login_withWrongPasswordOrUnknownEmail_returnsSameError() throws Exception {
        String email = createUser();

        postLogin(email, "wrong-password").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
        postLogin("nobody@example.com", "wrong-password").andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void login_withoutCsrfToken_isForbidden() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@example.com\",\"password\":\"x\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }

    @Test
    void login_withBlankFields_returnsValidationError() throws Exception {
        postLogin("", "").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(2)));
    }

    @Test
    void login_afterFiveFailures_isRateLimitedEvenWithCorrectPassword() throws Exception {
        String email = createUser();
        for (int i = 0; i < 5; i++) {
            postLogin(email, "wrong-password").andExpect(status().isUnauthorized());
        }

        postLogin(email, PASSWORD).andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("TOO_MANY_ATTEMPTS"));
    }

    @Test
    void me_withoutSession_returns401() throws Exception {
        mockMvc.perform(get("/api/v1/me")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void logout_endsSession() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(post("/api/v1/auth/logout").with(csrf()).cookie(session))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/me").cookie(session)).andExpect(status().isUnauthorized());
    }

    @Test
    void updateMe_changesPreferences() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(patch("/api/v1/me").with(csrf()).cookie(session).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"locale\":\"bg\",\"timeZone\":\"Europe/London\",\"weekStart\":\"SUNDAY\",\"currency\":\"usd\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.locale").value("bg"))
                .andExpect(jsonPath("$.timeZone").value("Europe/London"))
                .andExpect(jsonPath("$.weekStart").value("SUNDAY"))
                .andExpect(jsonPath("$.currency").value("USD"));
        mockMvc.perform(get("/api/v1/me").cookie(session)).andExpect(jsonPath("$.locale").value("bg"));
    }

    @Test
    void updateMe_switchesTheOptionalPagesOnAndOff() throws Exception {
        Cookie session = newSession();

        call(PATCH, "/api/v1/me", session, "{\"showChallenges\":true,\"showVisionBoard\":true}")
                .andExpect(jsonPath("$.showChallenges").value(true))
                .andExpect(jsonPath("$.enabledModules", hasItems("challenges", "vision")));
        call(PATCH, "/api/v1/me", session, "{\"showChallenges\":false}")
                .andExpect(jsonPath("$.showVisionBoard").value(true))
                .andExpect(jsonPath("$.enabledModules", hasItem("vision")))
                .andExpect(jsonPath("$.enabledModules", not(hasItem("challenges"))));
    }

    @Test
    void updateMe_withUnknownTimeZone_returns400() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(patch("/api/v1/me").with(csrf()).cookie(session).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"timeZone\":\"Mars/Base\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("TIME_ZONE_INVALID"));
    }

    @Test
    void updateMe_withUnsupportedLocale_returnsFieldError() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(patch("/api/v1/me").with(csrf()).cookie(session).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"locale\":\"fr\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("locale"));
    }

    @Test
    void changePassword_withWrongCurrentPassword_returns400() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(post("/api/v1/me/password").with(csrf()).cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"nope\",\"newPassword\":\"a-brand-new-password\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CURRENT_PASSWORD_INVALID"));
    }

    @Test
    void changePassword_withShortNewPassword_returnsFieldError() throws Exception {
        Cookie session = loginCookie(createUser());

        mockMvc.perform(post("/api/v1/me/password").with(csrf()).cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"%s\",\"newPassword\":\"short\"}".formatted(PASSWORD)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("newPassword"));
    }

    @Test
    void changePassword_thenOldPasswordNoLongerWorks() throws Exception {
        String email = createUser();
        Cookie session = loginCookie(email);

        mockMvc.perform(post("/api/v1/me/password").with(csrf()).cookie(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentPassword\":\"%s\",\"newPassword\":\"a-brand-new-password\"}"
                                .formatted(PASSWORD)))
                .andExpect(status().isNoContent());

        postLogin(email, PASSWORD).andExpect(status().isUnauthorized());
        postLogin(email, "a-brand-new-password").andExpect(status().isNoContent());
    }
}
