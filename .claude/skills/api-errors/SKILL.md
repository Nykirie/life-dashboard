---
name: api-errors
description: Error handling rules: one @RestControllerAdvice, domain exceptions, safe messages, security entry points. Use when writing controllers, services, exceptions or the global exception handler.
---

## Life Dashboard overrides (apply first)

- `ApiError` is the project's error body (SPEC BR-GEN-4 was updated to match). Do not use `ProblemDetail`.
- Not-owned or missing resources return **404**, never 403 (BR-GEN-1).
- Existing implementation: `common/error/` (`ApiError`, `ApiException`, `GlobalExceptionHandler`) and `security/ApiError*` entry point / access-denied handler (Jackson 3: `tools.jackson.databind.ObjectMapper`).

---

# Error Handling — `ApiError`

- Services throw domain exceptions; one `@RestControllerAdvice` (`GlobalExceptionHandler` in `common/error/`) maps them to responses using the project's own **`ApiError` record**.
- Do NOT use Spring's `ProblemDetail`, do NOT extend `ResponseEntityExceptionHandler`, keep `spring.mvc.problemdetails.enabled` off — every error, including framework errors, has the same shape.
- Every error body is an `ApiError`, nothing else:
  ```java
  public record ApiError(
          Instant timestamp,
          int status,                      // HTTP status code, e.g. 404
          String error,                    // reason phrase, e.g. "Not Found"
          String code,                     // stable machine-readable code, e.g. "ORDER_NOT_FOUND"
          String message,                  // safe, human-readable message
          String path,                     // request URI
          List<FieldError> fieldErrors) {  // validation errors; empty list (never null) otherwise

      public record FieldError(String field, String message) {}

      public static ApiError of(HttpStatus status, String code, String message, String path) {
          return new ApiError(Instant.now(), status.value(), status.getReasonPhrase(), code, message, path, List.of());
      }
  }
  ```
- Domain exceptions extend a common base `ApiException(HttpStatus status, String code, String message)`, so the advice needs one handler for all of them. Clients depend on `code`, never on `message` text.
- Handlers return `ResponseEntity<ApiError>`; the path comes from `HttpServletRequest#getRequestURI()`.
- Handle explicitly:
  - `ApiException` subclasses → their own status and code;
  - `MethodArgumentNotValidException`, `HandlerMethodValidationException` → 400 `VALIDATION_FAILED` with `fieldErrors` (one entry per violation);
  - `HttpMessageNotReadableException`, `MissingServletRequestParameterException`, `MethodArgumentTypeMismatchException` → 400;
  - `NoResourceFoundException` → 404; `HttpRequestMethodNotSupportedException` → 405; `HttpMediaTypeNotSupportedException` → 415;
  - `DataIntegrityViolationException`, `ObjectOptimisticLockingFailureException` → 409;
  - `AccessDeniedException` (from `@PreAuthorize`) → 403;
  - catch-all `Exception` → 500 `INTERNAL_ERROR`.
- Spring Security rejects unauthenticated/forbidden requests in the filter chain, before the advice is reached: register a custom `AuthenticationEntryPoint` (401) and `AccessDeniedHandler` (403) that write the same `ApiError` JSON.
- The catch-all handler logs the full exception and returns a generic message. Never return `ex.getMessage()`, stack traces, SQL, or class names to the client.
- Never swallow exceptions; when wrapping, pass the cause; log once where handled.
