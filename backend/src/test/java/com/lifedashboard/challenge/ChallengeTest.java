package com.lifedashboard.challenge;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;

class ChallengeTest {

    private static LocalDate dec(int day) {
        return LocalDate.of(2026, 12, day);
    }

    /** From 1 to 10 December. */
    private static Challenge challenge(boolean strict) {
        return new Challenge(UUID.randomUUID(), "Ten days", null, dec(1), 10, strict);
    }

    private static Set<LocalDate> until(int lastDay) {
        return new HashSet<>(dec(1).datesUntil(dec(lastDay).plusDays(1)).collect(Collectors.toSet()));
    }

    @Test
    void strict_yesterdayCanStillBeSaved_butNotTheDayBefore() {
        assertThat(challenge(true).statusOn(dec(1), Set.of())).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(true).statusOn(dec(2), Set.of())).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(true).statusOn(dec(3), Set.of())).isEqualTo(ChallengeStatus.FAILED);
        assertThat(challenge(true).statusOn(dec(5), until(3))).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(true).statusOn(dec(6), until(3))).isEqualTo(ChallengeStatus.FAILED);
    }

    @Test
    void strict_theEnd() {
        assertThat(challenge(true).statusOn(dec(10), until(10))).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(true).statusOn(dec(11), until(10))).isEqualTo(ChallengeStatus.COMPLETED);
        assertThat(challenge(true).statusOn(dec(11), until(9))).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(true).statusOn(dec(12), until(9))).isEqualTo(ChallengeStatus.FAILED);
        assertThat(challenge(true).statusOn(dec(31), until(10))).isEqualTo(ChallengeStatus.COMPLETED);
    }

    @Test
    void relaxed_neverFails() {
        assertThat(challenge(false).statusOn(LocalDate.of(2026, 11, 30), Set.of())).isEqualTo(ChallengeStatus.UPCOMING);
        assertThat(challenge(false).statusOn(dec(9), Set.of())).isEqualTo(ChallengeStatus.ACTIVE);
        assertThat(challenge(false).statusOn(dec(11), Set.of())).isEqualTo(ChallengeStatus.COMPLETED);
    }

    @Test
    void openDays_dependOnStrictness() {
        assertThat(challenge(true).isOpenOn(dec(4), dec(5))).isTrue();
        assertThat(challenge(true).isOpenOn(dec(3), dec(5))).isFalse();
        assertThat(challenge(false).isOpenOn(dec(1), dec(5))).isTrue();
        assertThat(challenge(false).isOpenOn(dec(6), dec(5))).isFalse();
        assertThat(challenge(false).dayNumber(dec(5))).isEqualTo(5);
        assertThat(challenge(false).dayNumber(dec(20))).isEqualTo(10);
    }
}
