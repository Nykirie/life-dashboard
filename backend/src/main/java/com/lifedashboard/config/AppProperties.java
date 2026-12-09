package com.lifedashboard.config;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "app")
public record AppProperties(Registration registration, String storagePath, List<String> modulesEnabled,
        InitialUser initialUser) {

    public AppProperties {
        modulesEnabled = modulesEnabled == null ? List.of() : List.copyOf(modulesEnabled);
    }

    public record Registration(boolean enabled) {}

    public record InitialUser(String email, String password) {

        public boolean isConfigured() {
            return email != null && !email.isBlank() && password != null && !password.isBlank();
        }
    }
}
