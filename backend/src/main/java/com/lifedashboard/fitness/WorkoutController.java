package com.lifedashboard.fitness;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/workouts")
class WorkoutController {

    private final WorkoutService service;
    private final CurrentUser currentUser;

    WorkoutController(WorkoutService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<WorkoutResponse> range(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.range(currentUser.id(), from, to);
    }

    @GetMapping("/progress")
    List<ExerciseProgressResponse> progress() {
        return service.progress(currentUser.id());
    }

    @PostMapping
    ResponseEntity<WorkoutResponse> create(@Valid @RequestBody WorkoutRequest request) {
        WorkoutResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/workouts/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    WorkoutResponse save(@PathVariable UUID id, @Valid @RequestBody WorkoutRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }
}
