package com.lifedashboard.user;

import java.util.Optional;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Checks an email/password pair. Always performs a hash comparison so timing does not reveal unknown emails. */
@Service
public class CredentialsVerifier {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String dummyHash;

    CredentialsVerifier(UserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.dummyHash = passwordEncoder.encode("dummy-password-for-timing");
    }

    @Transactional(readOnly = true)
    public Optional<UUID> verify(String email, String rawPassword) {
        Optional<User> user = users.findByEmail(email);
        boolean matches = passwordEncoder.matches(rawPassword, user.map(User::getPasswordHash).orElse(dummyHash));
        return user.filter(u -> matches).map(User::getId);
    }
}
