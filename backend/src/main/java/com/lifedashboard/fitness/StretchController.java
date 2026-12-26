package com.lifedashboard.fitness;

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
@RequestMapping("/api/v1/stretches")
class StretchController {

    private final StretchService service;
    private final CurrentUser currentUser;

    StretchController(StretchService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<StretchResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    ResponseEntity<StretchResponse> create(@Valid @RequestBody StretchRequest request) {
        StretchResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/stretches/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    StretchResponse save(@PathVariable UUID id, @Valid @RequestBody StretchRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }
}
