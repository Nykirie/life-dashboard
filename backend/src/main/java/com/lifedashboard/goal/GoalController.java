package com.lifedashboard.goal;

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
@RequestMapping("/api/v1/goals")
class GoalController {

    private final GoalService service;
    private final CurrentUser currentUser;

    GoalController(GoalService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<GoalResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    ResponseEntity<GoalResponse> create(@Valid @RequestBody GoalRequest request) {
        GoalResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/goals/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    GoalResponse save(@PathVariable UUID id, @Valid @RequestBody GoalRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @PostMapping("/{id}/complete")
    GoalResponse complete(@PathVariable UUID id) {
        return service.complete(currentUser.id(), id);
    }

    @PostMapping("/{id}/reopen")
    GoalResponse reopen(@PathVariable UUID id) {
        return service.reopen(currentUser.id(), id);
    }

    @PostMapping("/{id}/steps")
    @ResponseStatus(HttpStatus.CREATED)
    GoalResponse.Step createStep(@PathVariable UUID id, @Valid @RequestBody GoalStepRequest request) {
        return service.createStep(currentUser.id(), id, request);
    }

    @PutMapping("/steps/{id}")
    GoalResponse.Step saveStep(@PathVariable UUID id, @Valid @RequestBody GoalStepRequest request) {
        return service.saveStep(currentUser.id(), id, request);
    }

    @DeleteMapping("/steps/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteStep(@PathVariable UUID id) {
        service.deleteStep(currentUser.id(), id);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
        return ResponseEntity.noContent().build();
    }
}
