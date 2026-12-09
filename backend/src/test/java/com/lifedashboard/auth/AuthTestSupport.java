package com.lifedashboard.auth;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import com.lifedashboard.IntegrationTestBase;
import com.lifedashboard.user.UserService;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

abstract class AuthTestSupport extends IntegrationTestBase {

    static final String PASSWORD = "correct-horse-battery";

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserService userService;

    String createUser() {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        userService.create(email, "Test User", PASSWORD);
        return email;
    }

    ResultActions postLogin(String email, String password) throws Exception {
        return mockMvc.perform(post("/api/v1/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }

    Cookie loginCookie(String email) throws Exception {
        return postLogin(email, PASSWORD).andReturn().getResponse().getCookie("SESSION");
    }
}
