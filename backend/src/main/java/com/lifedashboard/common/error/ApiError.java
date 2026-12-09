package com.lifedashboard.common.error;

import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;

/** The single error body returned by every failing request. Clients depend on {@code code}, not {@code message}. */
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String code,
        String message,
        String path,
        List<FieldError> fieldErrors) {

    public record FieldError(String field, String message) {}

    public static ApiError of(HttpStatus status, String code, String message, String path) {
        return of(status, code, message, path, List.of());
    }

    public static ApiError of(HttpStatus status, String code, String message, String path,
            List<FieldError> fieldErrors) {
        return new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), code, message, path,
                List.copyOf(fieldErrors));
    }
}
