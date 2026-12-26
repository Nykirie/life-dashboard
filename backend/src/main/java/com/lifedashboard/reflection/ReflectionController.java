package com.lifedashboard.reflection;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.time.YearMonth;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reflections")
class ReflectionController {

    private final ReflectionService service;
    private final CurrentUser currentUser;

    ReflectionController(ReflectionService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    /** The written months, the latest first. */
    @GetMapping
    List<ReflectionListItem> list() {
        return service.list(currentUser.id());
    }

    @GetMapping("/{month}")
    ReflectionResponse get(@PathVariable YearMonth month) {
        return service.get(currentUser.id(), month);
    }

    @PutMapping("/{month}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@PathVariable YearMonth month, @Valid @RequestBody ReflectionText text) {
        service.save(currentUser.id(), month, text);
    }
}
