package com.lifedashboard.challenge;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/challenges")
class ChallengeController {

    private final ChallengeService service;
    private final CurrentUser currentUser;

    ChallengeController(ChallengeService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<ChallengeResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ChallengeResponse create(@Valid @RequestBody ChallengeRequest request) {
        return service.create(currentUser.id(), request);
    }

    @PutMapping("/{id}")
    ChallengeResponse update(@PathVariable UUID id, @Valid @RequestBody ChallengeRequest request) {
        return service.update(currentUser.id(), id, request);
    }

    @PostMapping("/{id}/restart")
    @ResponseStatus(HttpStatus.CREATED)
    ChallengeResponse restart(@PathVariable UUID id) {
        return service.restart(currentUser.id(), id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }

    @PutMapping("/{id}/rules/{ruleId}/checks/{date}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void check(@PathVariable UUID id, @PathVariable UUID ruleId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        service.setKept(currentUser.id(), id, ruleId, date, true);
    }

    @DeleteMapping("/{id}/rules/{ruleId}/checks/{date}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void uncheck(@PathVariable UUID id, @PathVariable UUID ruleId,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        service.setKept(currentUser.id(), id, ruleId, date, false);
    }
}
