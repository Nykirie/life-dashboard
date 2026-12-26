package com.lifedashboard.finance;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.http.HttpMethod.DELETE;
import static org.springframework.http.HttpMethod.GET;
import static org.springframework.http.HttpMethod.POST;
import static org.springframework.http.HttpMethod.PUT;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.lifedashboard.ApiTestSupport;
import jakarta.servlet.http.Cookie;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

class FinanceIntegrationTest extends ApiTestSupport {

    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Europe/Sofia"));
    private static final String MONTH = "/api/v1/finance/month?month=";

    private static String read(ResultActions result, String path) throws Exception {
        return JsonPath.read(result.andReturn().getResponse().getContentAsString(), path);
    }

    private String category(Cookie session, String kind, String key) throws Exception {
        List<String> ids = JsonPath.read(call(GET, "/api/v1/categories?kind=" + kind, session, null).andReturn()
                .getResponse().getContentAsString(), "$[?(@.systemKey == '%s')].id".formatted(key));
        return ids.getFirst();
    }

    private static String transaction(String type, String amount, Object date, String categoryId) {
        return """
                {"type":"%s","amount":%s,"date":"%s","categoryId":%s}"""
                .formatted(type, amount, date, categoryId == null ? "null" : "\"" + categoryId + "\"");
    }

    private ResultActions add(Cookie session, String type, String amount, Object date, String categoryId)
            throws Exception {
        return call(POST, "/api/v1/transactions", session, transaction(type, amount, date, categoryId));
    }

    @Test
    void month_sumsAndComparesAndSharesByCategory() throws Exception {
        Cookie session = newSession();
        String groceries = category(session, "EXPENSE", "GROCERIES");
        add(session, "INCOME", "2000", "2026-03-01", category(session, "INCOME", "SALARY")).andExpect(status().isCreated());
        add(session, "EXPENSE", "1000.40", "2026-03-02", groceries);
        add(session, "EXPENSE", "250", "2026-03-04", null);
        add(session, "EXPENSE", "500", "2026-02-28", groceries);

        call(GET, MONTH + "2026-03", session, null).andExpect(jsonPath("$.income").value(2000.0))
                .andExpect(jsonPath("$.expenses").value(1250.4)).andExpect(jsonPath("$.balance").value(749.6))
                .andExpect(jsonPath("$.previousExpenses").value(500.0))
                .andExpect(jsonPath("$.byCategory[*].percent", contains(80.0, 20.0)))
                .andExpect(jsonPath("$.byCategory[0].categoryId").value(groceries))
                .andExpect(jsonPath("$.canSpend").value(nullValue()))
                .andExpect(jsonPath("$.days", hasSize(31))).andExpect(jsonPath("$.days[3].spent").value(250.0))
                .andExpect(jsonPath("$.transactions", hasSize(3)));
        call(GET, MONTH + "2026-02", session, null).andExpect(jsonPath("$.days", hasSize(1)));
        call(GET, "/api/v1/finance/year?year=2026", session, null).andExpect(jsonPath("$", hasSize(12)))
                .andExpect(jsonPath("$[2].month").value("2026-03")).andExpect(jsonPath("$[2].expenses").value(1250.4));
    }

    @Test
    void transaction_isChecked_andBelongsToItsOwner() throws Exception {
        Cookie session = newSession();
        add(session, "EXPENSE", "5", TODAY, category(session, "INCOME", "SALARY")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("money.category.invalid"));
        add(session, "EXPENSE", "0", TODAY, null).andExpect(status().isBadRequest());
        add(session, "EXPENSE", "5", TODAY.plusDays(1), null).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("money.date.future"));
        String id = read(add(session, "EXPENSE", "5", TODAY, null), "$.id");

        String url = "/api/v1/transactions/" + id;
        call(PUT, url, newSession(), transaction("EXPENSE", "6", TODAY, null)).andExpect(status().isNotFound());
        call(DELETE, url, newSession(), null).andExpect(status().isNotFound());
        call(PUT, url, session, transaction("EXPENSE", "6.50", TODAY, null)).andExpect(jsonPath("$.amount").value(6.5));
        call(DELETE, url, session, null).andExpect(status().isNoContent());
    }

    @Test
    void bill_isPaidOnceAMonth_andIsNotDailySpending() throws Exception {
        Cookie session = newSession();
        String category = category(session, "EXPENSE", "BILLS");
        String bill = read(call(POST, "/api/v1/bills", session, """
                {"type":"EXPENSE","name":"Rent","amount":400,"dueDay":1,"categoryId":"%s"}""".formatted(category))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.paid").value(false)), "$.id");
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.money.dueBills[0].name").value("Rent"));

        String pay = "{\"amount\":410,\"date\":\"%s\"}".formatted(TODAY);
        String payment = read(call(POST, "/api/v1/bills/" + bill + "/payments", session, pay)
                .andExpect(status().isCreated()).andExpect(jsonPath("$.regular").value(true))
                .andExpect(jsonPath("$.categoryId").value(category)), "$.id");
        call(POST, "/api/v1/bills/" + bill + "/payments", session, pay).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("bill.paid"));
        call(GET, "/api/v1/bills", session, null).andExpect(jsonPath("$[0].paid").value(true));
        call(GET, MONTH + YearMonth.from(TODAY), session, null).andExpect(jsonPath("$.expenses").value(410.0))
                .andExpect(jsonPath("$.days", hasSize(1))).andExpect(jsonPath("$.days[0].spent").value(0));
        call(GET, "/api/v1/categories?kind=EXPENSE", session, null)
                .andExpect(jsonPath("$[?(@.systemKey == 'BILLS')].usageCount", contains(2)));

        call(DELETE, "/api/v1/transactions/" + payment, session, null);
        call(GET, "/api/v1/bills", session, null).andExpect(jsonPath("$[0].paid").value(false));
        call(POST, "/api/v1/bills/" + bill + "/payments", session, pay);
        call(DELETE, "/api/v1/bills/" + bill, session, null).andExpect(status().isNoContent());
        call(GET, MONTH + YearMonth.from(TODAY), session, null).andExpect(jsonPath("$.expenses").value(410.0))
                .andExpect(jsonPath("$.days[0].spent").value(0));
    }

    @Test
    void canSpend_keepsBillsAndSavingsAside() throws Exception {
        Cookie session = newSession();
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.money.canSpend").value(nullValue()));
        call(POST, "/api/v1/bills", session, "{\"type\":\"INCOME\",\"name\":\"Salary\",\"amount\":2000,\"dueDay\":31}");
        call(POST, "/api/v1/bills", session, "{\"type\":\"EXPENSE\",\"name\":\"Rent\",\"amount\":500,\"dueDay\":31}");
        String goal = read(call(POST, "/api/v1/savings", session,
                "{\"kind\":\"SAVING\",\"name\":\"Trip\",\"targetAmount\":1000,\"monthlyAmount\":200}"), "$.id");
        add(session, "EXPENSE", "10", TODAY, null);

        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.money.canSpend.month").value(1290.0))
                .andExpect(jsonPath("$.money.canSpend.spentToday").value(10.0));
        call(POST, "/api/v1/savings/" + goal + "/entries", session, "{\"amount\":250,\"date\":\"%s\"}".formatted(TODAY))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.progress.saved").value(250.0));
        call(GET, "/api/v1/dashboard", session, null).andExpect(jsonPath("$.money.canSpend.month").value(1240.0));
    }

    @Test
    void savings_cannotGoBelowZero() throws Exception {
        Cookie session = newSession();
        String goal = read(call(POST, "/api/v1/savings", session,
                "{\"kind\":\"DEBT\",\"name\":\"Loan\",\"targetAmount\":300,\"monthlyAmount\":100}")
                .andExpect(status().isCreated()), "$.id");
        String url = "/api/v1/savings/" + goal + "/entries";
        String body = "{\"amount\":%s,\"date\":\"" + TODAY + "\"}";
        String entry = read(call(POST, url, session, body.formatted("100")), "$.entries[0].id");
        call(POST, url, session, body.formatted("-150")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("savings.belowZero"));
        call(POST, url, session, body.formatted("0")).andExpect(status().isBadRequest());
        call(POST, url, newSession(), body.formatted("5")).andExpect(status().isNotFound());
        call(POST, url, session, body.formatted("-40")).andExpect(jsonPath("$.progress.saved").value(60.0));
        call(DELETE, url + "/" + entry, session, null).andExpect(status().isBadRequest());

        call(GET, "/api/v1/savings", session, null).andExpect(jsonPath("$[0].entries", hasSize(2)))
                .andExpect(jsonPath("$[0].progress.remaining").value(240.0));
        call(DELETE, "/api/v1/savings/" + goal, session, null).andExpect(status().isNoContent());
        call(GET, "/api/v1/savings", session, null).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void weeklyReview_showsWhatWasSpent() throws Exception {
        Cookie session = newSession();
        String url = "/api/v1/weekly-reviews/2026-03-02";
        call(GET, url, session, null).andExpect(jsonPath("$.summary.spent").value(nullValue()));
        add(session, "EXPENSE", "20", "2026-03-04", null);
        call(GET, url, session, null).andExpect(jsonPath("$.summary.spent").value(20.0))
                .andExpect(jsonPath("$.summary.noSpendDays").value(4));
    }
}
