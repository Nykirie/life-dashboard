package com.lifedashboard.auth;

import com.lifedashboard.common.error.ApiException;
import com.lifedashboard.user.CredentialsVerifier;
import com.lifedashboard.user.UserService;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

@Service
class AuthService {

    private static final String ROLE_USER = "ROLE_USER";

    private final UserService userService;
    private final CredentialsVerifier credentials;
    private final LoginAttemptService attempts;

    AuthService(UserService userService, CredentialsVerifier credentials, LoginAttemptService attempts) {
        this.userService = userService;
        this.credentials = credentials;
        this.attempts = attempts;
    }

    /** Returns an authenticated token whose name is the user id. Never reveals whether the email exists. */
    Authentication login(String rawEmail, String password) {
        String email = rawEmail.strip().toLowerCase();
        if (attempts.isBlocked(email)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "TOO_MANY_ATTEMPTS",
                    "Too many failed attempts, try again later");
        }
        UUID userId = credentials.verify(email, password).orElseGet(() -> {
            attempts.recordFailure(email);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password");
        });
        attempts.clear(email);
        return authenticated(userId);
    }

    Authentication register(String email, String displayName, String password) {
        return authenticated(userService.create(email, displayName, password));
    }

    private static Authentication authenticated(UUID userId) {
        var principal = new User(userId.toString(), "", List.of(new SimpleGrantedAuthority(ROLE_USER)));
        return UsernamePasswordAuthenticationToken.authenticated(principal, null, principal.getAuthorities());
    }
}
