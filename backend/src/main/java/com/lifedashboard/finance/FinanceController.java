package com.lifedashboard.finance;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.YearMonth;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/finance")
class FinanceController {

    private final FinanceService service;
    private final CurrentUser currentUser;

    FinanceController(FinanceService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/month")
    FinanceMonthResponse month(@RequestParam YearMonth month) {
        return service.month(currentUser.id(), month);
    }

    @GetMapping("/year")
    List<MonthTotals> year(@RequestParam @Min(2000) @Max(2100) int year) {
        return service.year(currentUser.id(), year);
    }
}
