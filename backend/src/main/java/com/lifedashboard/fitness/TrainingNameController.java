package com.lifedashboard.fitness;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/training-names")
class TrainingNameController {

    private final TrainingNameService service;
    private final CurrentUser currentUser;

    TrainingNameController(TrainingNameService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<TrainingNameResponse> list() {
        return service.list(currentUser.id());
    }

    @PutMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@Valid @RequestBody TrainingNameRequest request) {
        service.save(currentUser.id(), request);
    }
}
