package com.lifedashboard.user;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.config.AppProperties;
import java.time.DateTimeException;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final UserOnboardingService onboarding;
    private final AppProperties properties;

    UserService(UserRepository users, PasswordEncoder passwordEncoder, UserOnboardingService onboarding,
            AppProperties properties) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.onboarding = onboarding;
        this.properties = properties;
    }

    /** BR-AUTH-1: password policy is enforced by the request DTOs; this creates the user and its initial data. */
    @Transactional
    public UUID create(String email, String displayName, String rawPassword) {
        String normalized = email.strip().toLowerCase();
        if (users.existsByEmail(normalized)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "Email is already registered");
        }
        User user = users.saveAndFlush(new User(normalized, passwordEncoder.encode(rawPassword), displayName));
        onboarding.onboard(user.getId());
        return user.getId();
    }

    @Transactional(readOnly = true)
    public long count() {
        return users.count();
    }

    @Transactional(readOnly = true)
    public MeResponse get(UUID userId) {
        return MeResponse.of(load(userId), properties.modulesEnabled());
    }

    @Transactional
    public MeResponse update(UUID userId, UpdateMeRequest request) {
        User user = load(userId);
        try {
            user.updatePreferences(request.displayName(), request.locale(), request.timeZone(),
                    request.weekStart(), request.currency());
        } catch (DateTimeException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "TIME_ZONE_INVALID", "Unknown time zone");
        }
        return MeResponse.of(user, properties.modulesEnabled());
    }

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        User user = load(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CURRENT_PASSWORD_INVALID", "Current password is wrong");
        }
        user.changePasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    private User load(UUID userId) {
        return users.findById(userId).orElseThrow(ApiException::notFound);
    }
}
