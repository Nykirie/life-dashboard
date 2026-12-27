package com.lifedashboard.fitness;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/exercise-muscles")
class ExerciseMusclesController {

    private final ExerciseMusclesService service;
    private final CurrentUser currentUser;

    ExerciseMusclesController(ExerciseMusclesService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    List<ExerciseMusclesDto> list() {
        return service.list(currentUser.id());
    }

    @PutMapping
    ExerciseMusclesDto save(@Valid @RequestBody ExerciseMusclesDto request) {
        return service.save(currentUser.id(), request);
    }
}
