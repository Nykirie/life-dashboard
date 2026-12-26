package com.lifedashboard.mood;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/moods")
class MoodController {

    private final MoodService service;
    private final CurrentUser currentUser;

    MoodController(MoodService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<MoodResponse> year(@RequestParam @Min(2000) @Max(2100) int year) {
        return service.range(currentUser.id(), LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
    }

    /** 200 with the saved entry, or 204 when it was removed. */
    @PutMapping("/{date}")
    ResponseEntity<MoodResponse> save(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Valid @RequestBody SaveMoodRequest request) {
        return service.save(currentUser.id(), date, request)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
