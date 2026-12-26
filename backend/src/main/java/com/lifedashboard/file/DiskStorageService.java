package com.lifedashboard.file;

import com.lifedashboard.config.AppProperties;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

/** Keeps files under {@code APP_STORAGE_PATH}. Keys are built from ids only, never from user input. */
@Component
class DiskStorageService implements StorageService {

    private final Path root;

    DiskStorageService(AppProperties properties) {
        this.root = Path.of(properties.storagePath()).toAbsolutePath().normalize();
    }

    @Override
    public void save(String key, byte[] content) {
        Path target = root.resolve(key);
        try {
            Files.createDirectories(target.getParent());
            Files.write(target, content);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not store file " + key, e);
        }
    }

    @Override
    public Resource load(String key) {
        return new FileSystemResource(root.resolve(key));
    }

    @Override
    public void delete(String key) {
        try {
            Files.deleteIfExists(root.resolve(key));
        } catch (IOException e) {
            throw new UncheckedIOException("Could not delete file " + key, e);
        }
    }
}
