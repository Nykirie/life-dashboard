package com.lifedashboard.thought;


import com.lifedashboard.common.CurrentUser;
import com.lifedashboard.common.PageResponse;
import com.lifedashboard.common.error.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/thoughts")
class ThoughtController {

    private final ThoughtService service;
    private final CurrentUser currentUser;

    ThoughtController(ThoughtService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    PageResponse<ThoughtResponse> search(@RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") @Min(0) int page) {
        return service.search(currentUser.id(), q, page);
    }

    @GetMapping("/{date}")
    ThoughtResponse get(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return service.find(currentUser.id(), date).orElseThrow(ApiException::notFound);
    }

    /** 200 with the saved thought, or 204 when a blank text removed it. */
    @PutMapping("/{date}")
    ResponseEntity<ThoughtResponse> save(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @Valid @RequestBody SaveThoughtRequest request) {
        return service.save(currentUser.id(), date, request.text())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @DeleteMapping("/{date}")
    ResponseEntity<Void> delete(@PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        service.delete(currentUser.id(), date);
        return ResponseEntity.noContent().build();
    }
}
