package com.lifedashboard.finance;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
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
@RequestMapping("/api/v1/savings")
class SavingsController {

    private final SavingsService service;
    private final CurrentUser currentUser;

    SavingsController(SavingsService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<SavingsGoalResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    ResponseEntity<SavingsGoalResponse> create(@Valid @RequestBody SavingsGoalRequest request) {
        SavingsGoalResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/savings/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    SavingsGoalResponse save(@PathVariable UUID id, @Valid @RequestBody SavingsGoalRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }

    @PostMapping("/{id}/entries")
    @ResponseStatus(HttpStatus.CREATED)
    SavingsGoalResponse add(@PathVariable UUID id, @Valid @RequestBody SavingsEntryRequest request) {
        return service.add(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}/entries/{entryId}")
    SavingsGoalResponse removeEntry(@PathVariable UUID id, @PathVariable UUID entryId) {
        return service.removeEntry(currentUser.id(), id, entryId);
    }
}
