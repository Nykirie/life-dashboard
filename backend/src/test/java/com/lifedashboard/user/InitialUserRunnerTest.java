package com.lifedashboard.user;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.lifedashboard.config.AppProperties;
import java.util.List;
import org.junit.jupiter.api.Test;

class InitialUserRunnerTest {

    private final UserService userService = mock(UserService.class);

    private InitialUserRunner runnerWith(String email, String password) {
        var props = new AppProperties(new AppProperties.Registration(false), "./storage", List.of(),
                new AppProperties.InitialUser(email, password));
        return new InitialUserRunner(userService, props);
    }

    @Test
    void run_whenNoUsersAndConfigured_createsUser() {
        when(userService.count()).thenReturn(0L);

        runnerWith("me@example.com", "long-enough-password").run(null);

        verify(userService).create("me@example.com", "Me", "long-enough-password");
    }

    @Test
    void run_whenUsersExist_doesNothing() {
        when(userService.count()).thenReturn(1L);

        runnerWith("me@example.com", "long-enough-password").run(null);

        verify(userService, never()).create(any(), any(), any());
    }

    @Test
    void run_whenNotConfigured_doesNothing() {
        runnerWith("", "").run(null);

        verify(userService, never()).create(any(), any(), any());
    }
}
