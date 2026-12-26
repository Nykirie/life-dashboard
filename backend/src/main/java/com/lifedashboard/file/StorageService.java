package com.lifedashboard.file;

import org.springframework.core.io.Resource;

/** Where file contents are kept (BR-FILE-2). */
interface StorageService {

    void save(String key, byte[] content);

    Resource load(String key);

    void delete(String key);
}
