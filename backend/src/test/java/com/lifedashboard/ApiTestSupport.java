package com.lifedashboard;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

import com.lifedashboard.user.UserService;
import jakarta.servlet.http.Cookie;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** Shared helpers for API integration tests: user creation, login and authenticated requests. */
@AutoConfigureMockMvc
@TestPropertySource(properties = "app.storage-path=target/test-storage")
public abstract class ApiTestSupport extends IntegrationTestBase {

    protected static final String PASSWORD = "correct-horse-battery";

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected UserService userService;

    protected String createUser() {
        String email = "user-" + UUID.randomUUID() + "@example.com";
        userService.create(email, "Test User", PASSWORD);
        return email;
    }

    protected ResultActions postLogin(String email, String password) throws Exception {
        return mockMvc.perform(request(HttpMethod.POST, "/api/v1/auth/login").with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password)));
    }

    protected Cookie loginCookie(String email) throws Exception {
        return postLogin(email, PASSWORD).andReturn().getResponse().getCookie("SESSION");
    }

    /** Creates a user and returns a logged-in session cookie. */
    protected Cookie newSession() throws Exception {
        return loginCookie(createUser());
    }

    public ResultActions call(HttpMethod method, String url, Cookie session, String json) throws Exception {
        var builder = request(method, url).cookie(session).with(csrf());
        if (json != null) {
            builder.contentType(MediaType.APPLICATION_JSON).content(json);
        }
        return mockMvc.perform(builder);
    }
}
