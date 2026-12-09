package com.lifedashboard.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LoginAttemptServiceTest {

    private static final String EMAIL = "a@example.com";

    private static final class MutableClock extends Clock {
        private Instant now = Instant.parse("2026-12-09T10:00:00Z");

        void advance(Duration d) {
            now = now.plus(d);
        }

        @Override
        public ZoneOffset getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(java.time.ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    private final MutableClock clock = new MutableClock();
    private final LoginAttemptService service = new LoginAttemptService(clock);

    @Test
    void isBlocked_afterFiveFailures() {
        for (int i = 0; i < 4; i++) {
            service.recordFailure(EMAIL);
        }
        assertThat(service.isBlocked(EMAIL)).isFalse();

        service.recordFailure(EMAIL);

        assertThat(service.isBlocked(EMAIL)).isTrue();
    }

    @Test
    void isBlocked_isFalseAfterWindowPasses() {
        for (int i = 0; i < 5; i++) {
            service.recordFailure(EMAIL);
        }

        clock.advance(Duration.ofMinutes(15).plusSeconds(1));

        assertThat(service.isBlocked(EMAIL)).isFalse();
    }

    @Test
    void failuresOfOtherEmails_doNotBlock() {
        for (int i = 0; i < 5; i++) {
            service.recordFailure("other@example.com");
        }

        assertThat(service.isBlocked(EMAIL)).isFalse();
    }

    @Test
    void clear_resetsFailures() {
        for (int i = 0; i < 5; i++) {
            service.recordFailure(EMAIL);
        }

        service.clear(EMAIL);

        assertThat(service.isBlocked(EMAIL)).isFalse();
    }
}
