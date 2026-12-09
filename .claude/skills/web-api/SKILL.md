---
name: web-api
description: Controller, REST and DTO rules: record DTOs, MapStruct, validation, REST conventions, pagination, OpenAPI. Use when writing controllers, request/response DTOs or mappers.
---

## Life Dashboard overrides (apply first)

- Base path `/api/v1`; paginated lists use `PageResponse` (`content, page, size, totalElements`).
- Errors are `ApiError` (see `api-errors` skill).
- Document every endpoint in Swagger UI with example requests (SPEC 8.1).

---

# Web Layer, REST API & DTOs

## Controllers
- Controllers only parse/validate input, call one service method, and map the result to an HTTP response. **No business logic, no repositories, no `try/catch`.**
- Controllers are stateless singletons.

## DTOs & mapping
- NEVER expose `@Entity` classes. Separate `record` DTOs per use case: `CreateXRequest`, `UpdateXRequest`, `XResponse`, `XSummary`.
- Request DTOs contain only fields the client may set — never `id`, `version`, audit fields, or roles (mass assignment).
- Map with MapStruct: `componentModel = "spring"`, `unmappedTargetPolicy = ReportingPolicy.ERROR`; explicitly `ignore` `id`, `version`, audit fields, and password hashes when mapping requests to entities. Use `@MappingTarget` for updates.
- Mapping from entity to DTO happens inside the service transaction (no `LazyInitializationException`).
- Jackson formatting annotations (`@JsonProperty`, `@JsonFormat`, `@JsonInclude`) go on DTOs, never on entities.

## Validation
- `@Valid @RequestBody` for bodies; constraint annotations directly on `@PathVariable`/`@RequestParam`. No class-level `@Validated` on controllers.
- `@NotBlank` for strings, `@NotNull` for objects, `@NotEmpty` for collections; `@Valid` to cascade into nested DTOs.
- Format validation here; state-dependent business rules belong in the service; uniqueness is finally guaranteed by DB constraints.
- Custom rules: a constraint annotation + `ConstraintValidator`. Prefer separate create/update DTOs over validation groups.

## REST conventions
- Plural-noun resources: `/api/v1/orders/{id}/items` — no verbs in paths. Version in the path (`/api/v1`).
- `GET` read (safe), `POST` create, `PUT` full replace (idempotent), `PATCH` partial update, `DELETE` remove (idempotent).
- `201 Created` + `Location` (via `ServletUriComponentsBuilder.fromCurrentRequestUri()`), `204` for delete, `200` for reads/updates.
- `400` invalid input, `401` unauthenticated, `403` forbidden, `404` not found, `409` conflict, `422` semantic validation, `429` rate limited (+ `Retry-After`), `500` unexpected.
- Collections are paginated (`Pageable`, enforced max page size) and returned in a page wrapper DTO, not raw `Page` JSON.
- Critical non-idempotent operations (payments, orders) accept an `Idempotency-Key` header.

## API documentation
- Expose an OpenAPI spec (springdoc-openapi); document request/response DTOs, status codes, and the `ApiError` format.
- Breaking changes require a new version (`/api/v2`); additive changes (new optional fields) are allowed in place.
