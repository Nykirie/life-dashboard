package com.lifedashboard.vision;

import com.lifedashboard.common.CurrentUser;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/v1/vision")
class VisionController {

    private final VisionService service;
    private final CurrentUser currentUser;

    VisionController(VisionService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @GetMapping
    VisionResponse get() {
        return service.get(currentUser.id());
    }

    @PutMapping("/board-image")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setBoardImage(@RequestBody BoardImageRequest request) {
        service.setBoardImage(currentUser.id(), request.fileId());
    }

    @PostMapping("/sections")
    @ResponseStatus(HttpStatus.CREATED)
    VisionResponse.Section createSection(@Valid @RequestBody VisionSectionRequest request) {
        return service.createSection(currentUser.id(), request);
    }

    @PutMapping("/sections/{id}")
    VisionResponse.Section saveSection(@PathVariable UUID id, @Valid @RequestBody VisionSectionRequest request) {
        return service.saveSection(currentUser.id(), id, request);
    }

    @DeleteMapping("/sections/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteSection(@PathVariable UUID id) {
        service.deleteSection(currentUser.id(), id);
    }

    @PutMapping("/sections/order")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reorderSections(@Valid @RequestBody ReorderSectionsRequest request) {
        service.reorderSections(currentUser.id(), request.ids());
    }

    @PostMapping("/sections/{id}/items")
    @ResponseStatus(HttpStatus.CREATED)
    VisionResponse.Item createItem(@PathVariable UUID id, @Valid @RequestBody VisionItemRequest request) {
        return service.createItem(currentUser.id(), id, request);
    }

    @PutMapping("/items/{id}")
    VisionResponse.Item saveItem(@PathVariable UUID id, @Valid @RequestBody VisionItemRequest request) {
        return service.saveItem(currentUser.id(), id, request);
    }

    @DeleteMapping("/items/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteItem(@PathVariable UUID id) {
        service.deleteItem(currentUser.id(), id);
    }
}
