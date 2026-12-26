package com.lifedashboard.task;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tasks")
class TaskController {

    private final TaskService service;
    private final CurrentUser currentUser;

    TaskController(TaskService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<TaskResponse> range(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) List<Horizon> horizon,
            @RequestParam(required = false) List<TaskStatus> status,
            @RequestParam(required = false) List<UUID> categoryId) {
        return service.range(currentUser.id(), from, to, horizon, status, categoryId);
    }

    @GetMapping("/inbox")
    List<TaskResponse> inbox() {
        return service.inbox(currentUser.id());
    }

    @GetMapping("/overdue")
    List<TaskResponse> overdue(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return service.overdue(currentUser.id(), date);
    }

    @GetMapping("/events")
    List<TaskResponse> events(@RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from) {
        return service.events(currentUser.id(), from);
    }

    @GetMapping("/{id}")
    TaskResponse get(@PathVariable UUID id) {
        return service.get(currentUser.id(), id);
    }

    @PostMapping
    ResponseEntity<TaskResponse> create(@Valid @RequestBody CreateTaskRequest request) {
        TaskResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/tasks/" + created.id())).body(created);
    }

    @PatchMapping("/{id}")
    TaskResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateTaskRequest request) {
        return service.update(currentUser.id(), id, request);
    }

    @PostMapping("/{id}/move-to-today")
    TaskResponse moveToToday(@PathVariable UUID id) {
        return service.moveToToday(currentUser.id(), id);
    }

    @PostMapping("/{id}/duplicate")
    ResponseEntity<TaskResponse> duplicate(@PathVariable UUID id) {
        TaskResponse copy = service.duplicate(currentUser.id(), id);
        return ResponseEntity.created(URI.create("/api/v1/tasks/" + copy.id())).body(copy);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/order")
    ResponseEntity<Void> reorder(@Valid @RequestBody ReorderTasksRequest request) {
        service.reorder(currentUser.id(), request.ids());
        return ResponseEntity.noContent().build();
    }
}
