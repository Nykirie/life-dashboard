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
@RequestMapping("/api/v1")
class TrainingWeekController {

    private final TrainingWeekService service;
    private final CurrentUser currentUser;

    TrainingWeekController(TrainingWeekService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping("/training-slots")
    List<TrainingSlotResponse> slots() {
        return service.slots(currentUser.id());
    }

    @PostMapping("/training-slots")
    ResponseEntity<TrainingSlotResponse> createSlot(@Valid @RequestBody TrainingSlotRequest request) {
        TrainingSlotResponse created = service.createSlot(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/training-slots/" + created.id())).body(created);
    }

    @PutMapping("/training-slots/{id}")
    TrainingSlotResponse saveSlot(@PathVariable UUID id, @Valid @RequestBody TrainingSlotRequest request) {
        return service.saveSlot(currentUser.id(), id, request);
    }

    @DeleteMapping("/training-slots/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteSlot(@PathVariable UUID id) {
        service.deleteSlot(currentUser.id(), id);
    }

    @GetMapping("/training-days")
    List<TrainingDayResponse> days(@RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return service.days(currentUser.id(), from, to);
    }

    @PutMapping("/training-days/{date}")
    TrainingDayResponse saveDay(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Valid @RequestBody TrainingDayRequest request) {
        return service.saveDay(currentUser.id(), date, request);
    }
}
