package com.lifedashboard.finance;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class CanSpendTest {

    private static final LocalDate DAY = LocalDate.of(2027, 1, 22);

    private static BigDecimal of(String value) {
        return new BigDecimal(value);
    }

    @Test
    void canSpend_staysTheSameForTheDay_whileMoneyIsSpent() {
        CanSpend before = CanSpend.of(of("2000"), of("1000"), of("0"), DAY);
        assertThat(before.daysLeft()).isEqualTo(10);
        assertThat(before.today()).isEqualByComparingTo("100");
        CanSpend after = CanSpend.of(of("2000"), of("1030"), of("30"), DAY);
        assertThat(after.perDay()).isEqualByComparingTo("100");
        assertThat(after.today()).isEqualByComparingTo("70");
        assertThat(after.month()).isEqualByComparingTo("970");
    }

    @Test
    void canSpend_onTheLastDay_isAllThatIsLeft_andCanBeNegative() {
        assertThat(CanSpend.of(of("100"), of("60"), of("0"), LocalDate.of(2027, 2, 28)).today()).isEqualByComparingTo("40");
        assertThat(CanSpend.of(of("100"), of("160"), of("0"), DAY).today()).isEqualByComparingTo("-6");
    }

    private static SavingsProgress progress(String target, String monthly, LocalDate targetDate, SavingsEntry... entries) {
        SavingsGoal goal = new SavingsGoal(UUID.randomUUID());
        goal.write(new SavingsGoalRequest(SavingsKind.SAVING, "Trip", of(target), targetDate,
                monthly == null ? null : of(monthly)));
        return SavingsProgress.of(goal, List.of(entries), DAY);
    }

    private static SavingsEntry entry(String amount, LocalDate date) {
        return new SavingsEntry(UUID.randomUUID(), of(amount), date);
    }

    @Test
    void finish_countsThisMonthOnlyWhileItsPartIsNotIn() {
        assertThat(progress("300", "100", null).finish()).hasToString("2027-03");
        SavingsProgress paid = progress("300", "100", null, entry("100", DAY));
        assertThat(paid.leftThisMonth()).isEqualByComparingTo("0");
        assertThat(paid.finish()).hasToString("2027-03");
        assertThat(progress("300", "100", null, entry("100", DAY.minusMonths(1))).finish()).hasToString("2027-02");
        assertThat(progress("300", null, null).finish()).isNull();
        assertThat(progress("300", "100", null, entry("300", DAY)).finish()).isNull();
    }

    @Test
    void savings_neverPlanMoreThanIsMissing_andKnowTheMonthlyNeed() {
        SavingsProgress almost = progress("300", "100", LocalDate.of(2027, 3, 1), entry("280", DAY.minusMonths(2)));
        assertThat(almost.leftThisMonth()).isEqualByComparingTo("20");
        assertThat(almost.neededPerMonth()).isEqualByComparingTo("6.67");
        assertThat(progress("300", null, DAY.minusDays(1)).neededPerMonth()).isNull();
    }
}
