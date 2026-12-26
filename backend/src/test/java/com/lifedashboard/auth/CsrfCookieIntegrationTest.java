package com.lifedashboard.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/**
 * Has its own application context, and must not use {@code csrf()}: that helper replaces the real cookie
 * repository for every later test in the same context.
 */
@TestPropertySource(properties = "spring.application.name=csrf-cookie-test")
class CsrfCookieIntegrationTest extends ApiTestSupport {

    /** The login page makes no other request before the login, so this one must hand out the token. */
    @Test
    void me_withoutSession_setsCsrfCookieForLogin() throws Exception {
        Cookie token = mockMvc.perform(get("/api/v1/me")).andReturn().getResponse().getCookie("XSRF-TOKEN");

        assertThat(token).isNotNull();
        assertThat(token.isHttpOnly()).isFalse();
    }
}
