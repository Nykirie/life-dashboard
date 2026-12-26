package com.lifedashboard.habit;

import static org.assertj.core.api.Assertions.assertThat;

import com.lifedashboard.user.UserCalendar;
import com.lifedashboard.user.WeekStart;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class HabitStatsTest {

    /** A Wednesday. */
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 9);
    private static final LocalDate LONG_AGO = LocalDate.of(2026, 1, 1);

    private static LocalDate dec(int day) {
        return LocalDate.of(2026, 12, day);
    }

    private static Habit daily(LocalDate start) {
        return new Habit(UUID.randomUUID(), "Read", "R", "#112233", start, 0);
    }

    private static Habit weekly(LocalDate start, int target) {
        Habit habit = daily(start);
        habit.setFrequency(HabitFrequency.WEEKLY_TARGET, target);
        return habit;
    }

    private static HabitStats stats(Habit habit, LocalDate... done) {
        return new HabitStats(habit, List.of(done), new UserCalendar(TODAY, WeekStart.MONDAY));
    }

    private static LocalDate[] days(int... days) {
        return Arrays.stream(days).mapToObj(HabitStatsTest::dec).toArray(LocalDate[]::new);
    }

    @Test
    void currentStreak_todayNotDoneYet_countsUpToYesterday() {
        assertThat(stats(daily(LONG_AGO), days(6, 7, 8)).currentStreak()).isEqualTo(3);
        assertThat(stats(daily(LONG_AGO), days(6, 7, 8, 9)).currentStreak()).isEqualTo(4);
    }

    @Test
    void currentStreak_forgivesOneMissedDayAWeek() {
        assertThat(stats(daily(LONG_AGO), days(6, 7, 9)).currentStreak()).isEqualTo(3);
        assertThat(stats(daily(LONG_AGO), days(6, 7)).currentStreak()).isEqualTo(2);
        // Thursday 3 December and Tuesday 8 December are in different weeks.
        assertThat(stats(daily(LONG_AGO), days(1, 2, 4, 5, 6, 7, 9)).currentStreak()).isEqualTo(7);
    }

    @Test
    void currentStreak_twoMissedDays_breakIt() {
        assertThat(stats(daily(LONG_AGO), days(4, 5, 6)).currentStreak()).isZero();
        assertThat(stats(daily(LONG_AGO), days(5, 8, 9)).currentStreak()).isEqualTo(2);
        // Wednesday 2 and Friday 4 December are in the same week; the later one is forgiven.
        assertThat(stats(daily(LONG_AGO), days(1, 3, 5, 6, 7, 8)).currentStreak()).isEqualTo(5);
    }

    @Test
    void currentStreak_weekly_unfinishedWeekDoesNotBreakIt() {
        LocalDate[] threeWeeksPlusOne = {
            LocalDate.of(2026, 11, 16), LocalDate.of(2026, 11, 18), LocalDate.of(2026, 11, 20),
            LocalDate.of(2026, 11, 23), LocalDate.of(2026, 11, 25), LocalDate.of(2026, 11, 27),
            LocalDate.of(2026, 11, 30), dec(2), dec(4),
            dec(7)};
        assertThat(stats(weekly(LONG_AGO, 3), threeWeeksPlusOne).currentStreak()).isEqualTo(3);
    }

    @Test
    void currentStreak_weekly_countsThisWeekOnceTheTargetIsMet() {
        assertThat(stats(weekly(LONG_AGO, 2), days(1, 3, 7, 8)).currentStreak()).isEqualTo(2);
    }

    @Test
    void currentStreak_weekly_missedWeekBreaksIt() {
        assertThat(stats(weekly(LONG_AGO, 2), LocalDate.of(2026, 11, 23), LocalDate.of(2026, 11, 24), dec(1), dec(7),
                dec(8)).currentStreak()).isEqualTo(1);
    }

    @Test
    void weeks_followTheUsersFirstDay() {
        // Sunday 6 December belongs to the current week only when weeks start on Sunday.
        Habit habit = weekly(LONG_AGO, 2);
        List<LocalDate> done = List.of(dec(6), dec(7));
        assertThat(new HabitStats(habit, done, new UserCalendar(TODAY, WeekStart.SUNDAY)).doneInWeekOf(TODAY)).isEqualTo(2);
        assertThat(new HabitStats(habit, done, new UserCalendar(TODAY, WeekStart.MONDAY)).doneInWeekOf(TODAY)).isEqualTo(1);
    }

    @Test
    void longestStreak_findsTheLongestRunInHistory() {
        assertThat(stats(daily(LONG_AGO), days(1, 2, 3, 4, 6, 7, 9)).longestStreak()).isEqualTo(7);
        assertThat(stats(daily(LONG_AGO), days(1, 3, 5, 6, 7, 8)).longestStreak()).isEqualTo(5);
        assertThat(stats(daily(LONG_AGO), days(1, 2, 3, 6, 7)).longestStreak()).isEqualTo(3);
        assertThat(stats(daily(LONG_AGO)).longestStreak()).isZero();
        assertThat(stats(weekly(LONG_AGO, 1), LocalDate.of(2026, 11, 10), LocalDate.of(2026, 11, 17), dec(8))
                .longestStreak()).isEqualTo(2);
    }

    @Test
    void rate_daily_isOfTheWholePeriod() {
        assertThat(stats(daily(LONG_AGO), days(1, 2, 3)).rate(dec(1), dec(31))).isEqualTo(10);
    }

    @Test
    void share_isOfTheWholeMonth_alsoWhenTheHabitBeganInIt() {
        assertThat(stats(daily(dec(6)), days(6, 7)).share(dec(1), dec(31))).isEqualTo(new HabitStats.Share(2, 31));
    }

    @Test
    void rateSinceStart_startsOnTheStartDate() {
        assertThat(stats(daily(dec(6)), days(6, 7)).rateSinceStart(dec(1), dec(9))).isEqualTo(50);
        assertThat(stats(daily(LONG_AGO), days(8, 9)).rateSinceStart(dec(6), dec(9))).isEqualTo(50);
    }

    @Test
    void rate_archivedHabit_stopsOnTheArchiveDay() {
        Habit habit = daily(LONG_AGO);
        habit.setArchivedAt(dec(4));
        assertThat(stats(habit, days(1, 2)).rate(dec(1), dec(31))).isEqualTo(50);
        assertThat(stats(habit, days(3, 4)).currentStreak()).isEqualTo(2);
    }

    @Test
    void rate_withNothingPlanned_isNull() {
        assertThat(stats(daily(dec(5))).rate(dec(1), dec(4))).isNull();
        assertThat(stats(daily(LONG_AGO)).rate(dec(10), dec(31))).isNull();
    }

    @Test
    void rate_weekly_capsEachWeekAtTheTarget() {
        // Week of 30 November: 4 done, capped at 2. Week of 7 December: 1 of 2.
        assertThat(stats(weekly(LONG_AGO, 2), days(1, 2, 3, 4, 7)).share(dec(1), dec(31)))
                .isEqualTo(new HabitStats.Share(3, 10));
    }

    @Test
    void doneDaysOutsideTheActivePeriod_areIgnored() {
        assertThat(stats(daily(dec(8)), days(6, 7, 8)).currentStreak()).isEqualTo(1);
    }
}
