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
@RequestMapping("/api/v1/training-programs")
class TrainingProgramController {

    private final TrainingProgramService service;
    private final CurrentUser currentUser;

    TrainingProgramController(TrainingProgramService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<TrainingProgramResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    ResponseEntity<TrainingProgramResponse> create(@Valid @RequestBody TrainingProgramRequest request) {
        TrainingProgramResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/training-programs/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    TrainingProgramResponse save(@PathVariable UUID id, @Valid @RequestBody TrainingProgramRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }
}
