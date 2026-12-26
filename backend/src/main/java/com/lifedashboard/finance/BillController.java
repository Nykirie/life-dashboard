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
@RequestMapping("/api/v1/bills")
class BillController {

    private final BillService service;
    private final CurrentUser currentUser;

    BillController(BillService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<BillResponse> list() {
        return service.list(currentUser.id());
    }

    @PostMapping
    ResponseEntity<BillResponse> create(@Valid @RequestBody BillRequest request) {
        BillResponse created = service.create(currentUser.id(), request);
        return ResponseEntity.created(URI.create("/api/v1/bills/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    BillResponse save(@PathVariable UUID id, @Valid @RequestBody BillRequest request) {
        return service.save(currentUser.id(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        service.delete(currentUser.id(), id);
    }

    @PostMapping("/{id}/payments")
    @ResponseStatus(HttpStatus.CREATED)
    TransactionResponse pay(@PathVariable UUID id, @Valid @RequestBody PaymentRequest request) {
        return service.pay(currentUser.id(), id, request);
    }
}
