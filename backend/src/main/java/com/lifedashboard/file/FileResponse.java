package com.lifedashboard.file;

import java.util.UUID;

public record FileResponse(UUID id, String originalName, String contentType, long sizeBytes, String url) {

    static FileResponse of(StoredFile file) {
        return new FileResponse(file.getId(), file.getOriginalName(), file.getContentType(), file.getSizeBytes(),
                "/api/v1/files/" + file.getId());
    }
}
