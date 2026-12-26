package com.lifedashboard.file;

import com.lifedashboard.common.CurrentUser;
import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.UUID;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/files")
class FileController {

    private static final CacheControl PRIVATE_DAY = CacheControl.maxAge(Duration.ofDays(1)).cachePrivate();

    private final FileService service;
    private final CurrentUser currentUser;

    FileController(FileService service, CurrentUser currentUser) {
        this.service = service;
        this.currentUser = currentUser;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<FileResponse> upload(@RequestPart("file") MultipartFile file) throws IOException {
        FileResponse stored = service.upload(currentUser.id(), file.getOriginalFilename(), file.getBytes());
        return ResponseEntity.created(URI.create(stored.url())).body(stored);
    }

    /** BR-FILE-3: only the owner gets the file. */
    @GetMapping("/{id}")
    ResponseEntity<Resource> content(@PathVariable UUID id) {
        FileContent file = service.content(currentUser.id(), id);
        return ResponseEntity.ok().cacheControl(PRIVATE_DAY)
                .contentType(MediaType.parseMediaType(file.contentType())).body(file.resource());
    }
}
