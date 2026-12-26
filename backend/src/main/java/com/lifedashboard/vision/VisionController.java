package com.lifedashboard.vision;

import com.lifedashboard.common.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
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
}
