package com.lifedashboard.habit;


import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import java.time.LocalDate;
import java.time.YearMonth;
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
@RequestMapping("/api/v1/habits")
class HabitController {

    private final HabitService service;
    private final CurrentUser currentUser;

    HabitController(HabitService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<HabitResponse> list(@RequestParam(defaultValue = "false") boolean includeArchived) {
        return service.list(currentUser.id(), includeArchived);
    }

    @PostMapping
    ResponseEntity<HabitResponse> create(@Valid @RequestBody CreateHabitRequest request) {
        HabitResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/habits/" + created.id())).body(created);
    }

    @PostMapping("/starters")
    List<HabitResponse> createStarters() {
        return service.createStarters(currentUser.id());
    }

    @PatchMapping("/{id}")
    HabitResponse update(@PathVariable UUID id, @Valid @RequestBody UpdateHabitRequest request) {
        return service.update(currentUser.id(), id, request);
    }

    @PostMapping("/{id}/archive")
    HabitResponse archive(@PathVariable UUID id) {
        return service.archive(currentUser.id(), id);
    }

    @PostMapping("/{id}/restore")
    HabitResponse restore(@PathVariable UUID id) {
        return service.restore(currentUser.id(), id);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/order")
    ResponseEntity<Void> reorder(@Valid @RequestBody ReorderHabitsRequest request) {
        service.reorder(currentUser.id(), request.ids());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/logs/{date}")
    ResponseEntity<Void> markDone(@PathVariable UUID id,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        service.markDone(currentUser.id(), id, date);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/logs/{date}")
    ResponseEntity<Void> unmarkDone(@PathVariable UUID id,
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        service.unmarkDone(currentUser.id(), id, date);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/month")
    HabitMonthResponse month(@RequestParam YearMonth month) {
        return service.month(currentUser.id(), month);
    }

    @GetMapping("/year")
    HabitYearResponse year(@RequestParam @Min(2000) @Max(2100) int year) {
        return service.year(currentUser.id(), year);
    }

    @GetMapping("/{id}/stats")
    HabitStatsResponse stats(@PathVariable UUID id) {
        return service.stats(currentUser.id(), id);
    }
}
