package com.lifedashboard.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * BR-AUTH-6: after 5 failed logins within 15 minutes for one email, further attempts are blocked
 * for 15 minutes. State is in memory (single instance; see docs/DECISIONS.md).
 */
@Component
class LoginAttemptService {

    static final int MAX_FAILURES = 5;
    static final Duration WINDOW = Duration.ofMinutes(15);

    private final Clock clock;
    private final Map<String, Deque<Instant>> failures = new ConcurrentHashMap<>();

    LoginAttemptService(Clock clock) {
        this.clock = clock;
    }

    boolean isBlocked(String email) {
        Deque<Instant> attempts = failures.get(email);
        if (attempts == null) {
            return false;
        }
        synchronized (attempts) {
            prune(attempts);
            return attempts.size() >= MAX_FAILURES;
        }
    }

    void recordFailure(String email) {
        Deque<Instant> attempts = failures.computeIfAbsent(email, k -> new ArrayDeque<>());
        synchronized (attempts) {
            prune(attempts);
            attempts.addLast(Instant.now(clock));
        }
    }

    void clear(String email) {
        failures.remove(email);
    }

    private void prune(Deque<Instant> attempts) {
        Instant cutoff = Instant.now(clock).minus(WINDOW);
        while (!attempts.isEmpty() && attempts.peekFirst().isBefore(cutoff)) {
            attempts.removeFirst();
        }
    }
}
