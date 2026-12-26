package com.lifedashboard.file;

import org.springframework.core.io.Resource;

record FileContent(String contentType, Resource resource) {
}
