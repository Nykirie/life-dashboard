package com.lifedashboard.task;

import static org.assertj.core.api.Assertions.assertThat;

import com.lifedashboard.user.WeekStart;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class TaskScheduleTest {

    private static final LocalDate WEDNESDAY = LocalDate.of(2026, 12, 9);

    @Test
    void normalize_day_keepsTheDate() {
        assertThat(TaskSchedule.normalize(Horizon.DAY, WEDNESDAY, WeekStart.MONDAY)).isEqualTo(WEDNESDAY);
    }

    @Test
    void normalize_week_snapsToMondayOrSundayAccordingToSetting() {
        assertThat(TaskSchedule.normalize(Horizon.WEEK, WEDNESDAY, WeekStart.MONDAY))
                .isEqualTo(LocalDate.of(2026, 12, 7));
        assertThat(TaskSchedule.normalize(Horizon.WEEK, WEDNESDAY, WeekStart.SUNDAY))
                .isEqualTo(LocalDate.of(2026, 12, 6));
    }

    @Test
    void normalize_week_whenDateIsAlreadyTheFirstDay_isUnchanged() {
        LocalDate monday = LocalDate.of(2026, 12, 7);
        assertThat(TaskSchedule.normalize(Horizon.WEEK, monday, WeekStart.MONDAY)).isEqualTo(monday);
    }

    @Test
    void normalize_month_snapsToTheFirst() {
        assertThat(TaskSchedule.normalize(Horizon.MONTH, WEDNESDAY, WeekStart.MONDAY))
                .isEqualTo(LocalDate.of(2026, 12, 1));
    }

    @Test
    void normalize_none_isNull() {
        assertThat(TaskSchedule.normalize(Horizon.NONE, WEDNESDAY, WeekStart.MONDAY)).isNull();
    }

    @Test
    void isOverdue_dayTask_onlyWhenBeforeToday() {
        assertThat(TaskSchedule.isOverdue(Horizon.DAY, WEDNESDAY.minusDays(1), TaskStatus.TODO, WEDNESDAY)).isTrue();
        assertThat(TaskSchedule.isOverdue(Horizon.DAY, WEDNESDAY, TaskStatus.TODO, WEDNESDAY)).isFalse();
    }

    @Test
    void isOverdue_doneTask_neverOverdue() {
        assertThat(TaskSchedule.isOverdue(Horizon.DAY, WEDNESDAY.minusDays(5), TaskStatus.DONE, WEDNESDAY)).isFalse();
    }

    @Test
    void isOverdue_weekTask_afterTheWeekEnds() {
        LocalDate monday = LocalDate.of(2026, 12, 7);
        assertThat(TaskSchedule.isOverdue(Horizon.WEEK, monday, TaskStatus.TODO, LocalDate.of(2026, 12, 13))).isFalse();
        assertThat(TaskSchedule.isOverdue(Horizon.WEEK, monday, TaskStatus.TODO, LocalDate.of(2026, 12, 14))).isTrue();
    }

    @Test
    void isOverdue_monthTask_afterTheMonthEnds() {
        LocalDate first = LocalDate.of(2026, 11, 1);
        assertThat(TaskSchedule.isOverdue(Horizon.MONTH, first, TaskStatus.IN_PROGRESS, LocalDate.of(2026, 11, 30)))
                .isFalse();
        assertThat(TaskSchedule.isOverdue(Horizon.MONTH, first, TaskStatus.IN_PROGRESS, LocalDate.of(2026, 12, 1)))
                .isTrue();
    }

    @Test
    void isOverdue_inboxTask_neverOverdue() {
        assertThat(TaskSchedule.isOverdue(Horizon.NONE, null, TaskStatus.TODO, WEDNESDAY)).isFalse();
    }
}
