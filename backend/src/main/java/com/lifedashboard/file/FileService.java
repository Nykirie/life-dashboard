package com.lifedashboard.file;

import com.lifedashboard.common.error.ApiException;
import jakarta.persistence.EntityManager;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import org.apache.tika.Tika;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@Transactional(readOnly = true)
public class FileService {

    private static final Logger log = LoggerFactory.getLogger(FileService.class);
    /** The image formats every browser can show. */
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final int MAX_NAME_LENGTH = 255;

    private final StoredFileRepository repository;
    private final StorageService storage;
    private final EntityManager entityManager;
    private final Tika tika = new Tika();

    FileService(StoredFileRepository repository, StorageService storage, EntityManager entityManager) {
        this.repository = repository;
        this.storage = storage;
        this.entityManager = entityManager;
    }

    /** BR-FILE-1: the type comes from the content, not from the name or what the browser claims. */
    @Transactional
    FileResponse upload(UUID userId, String originalName, byte[] content) {
        String type = tika.detect(content);
        if (!ALLOWED_TYPES.contains(type)) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "file.type.notAllowed",
                    "Only JPEG, PNG and WebP images are allowed");
        }
        StoredFile file = new StoredFile(userId, shortName(originalName), type, content.length);
        storage.save(file.getStorageKey(), content);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) {
                    storage.delete(file.getStorageKey());
                }
            }
        });
        return FileResponse.of(repository.save(file));
    }

    FileContent content(UUID userId, UUID id) {
        StoredFile file = repository.findByIdAndUserId(id, userId).orElseThrow(ApiException::notFound);
        var resource = storage.load(file.getStorageKey());
        if (!resource.exists()) {
            log.warn("File {} is missing from storage", id);
            throw ApiException.notFound();
        }
        return new FileContent(file.getContentType(), resource);
    }

    /** For records that point to a file: it must exist and belong to the same user. {@code null} is fine. */
    public void requireOwned(UUID userId, UUID fileId) {
        if (fileId != null && !repository.existsByIdAndUserId(fileId, userId)) {
            throw ApiException.notFound();
        }
    }

    /** BR-FILE-4: call after a record stopped pointing to {@code oldId}; removes the file if nothing else does. */
    @Transactional
    public void release(UUID oldId, UUID newId) {
        if (oldId == null || Objects.equals(oldId, newId) || isUsed(oldId)) {
            return;
        }
        repository.findById(oldId).ifPresent(file -> {
            repository.delete(file);
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    storage.delete(file.getStorageKey());
                }
            });
        });
    }

    /** Every table that can point to a file. The flush makes changes of this transaction visible to the query. */
    private boolean isUsed(UUID id) {
        entityManager.flush();
        return (boolean) entityManager.createNativeQuery("""
                SELECT EXISTS (SELECT 1 FROM goals WHERE image_file_id = :id)
                    OR EXISTS (SELECT 1 FROM vision_sections WHERE image_file_id = :id)
                    OR EXISTS (SELECT 1 FROM recipes WHERE image_file_id = :id)
                    OR EXISTS (SELECT 1 FROM user_settings WHERE vision_board_image_file_id = :id)
                """, Boolean.class).setParameter("id", id).getSingleResult();
    }

    private static String shortName(String name) {
        String safe = name == null || name.isBlank() ? "image" : name.strip();
        return safe.length() > MAX_NAME_LENGTH ? safe.substring(0, MAX_NAME_LENGTH) : safe;
    }
}
