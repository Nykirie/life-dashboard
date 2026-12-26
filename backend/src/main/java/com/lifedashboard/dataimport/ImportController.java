package com.lifedashboard.dataimport;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/import")
class ImportController {

    private final ImportService service;
    private final CurrentUser currentUser;

    ImportController(ImportService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @PostMapping
    ImportResponse run(@Valid @RequestBody ImportRequest request) {
        return service.run(currentUser.id(), request);
    }
}
