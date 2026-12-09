package com.lifedashboard.user;

import com.lifedashboard.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/** BR-AUTH-2: creates the first user from environment variables when the users table is empty. */
@Component
class InitialUserRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(InitialUserRunner.class);

    private final UserService userService;
    private final AppProperties properties;

    InitialUserRunner(UserService userService, AppProperties properties) {
        this.userService = userService;
        this.properties = properties;
    }

    @Override
    public void run(ApplicationArguments args) {
        AppProperties.InitialUser initial = properties.initialUser();
        if (initial == null || !initial.isConfigured() || userService.count() > 0) {
            return;
        }
        userService.create(initial.email(), "Me", initial.password());
        log.info("Initial user created");
    }
}
