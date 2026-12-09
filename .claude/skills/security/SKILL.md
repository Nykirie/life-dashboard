---
name: security
description: Security rules: authentication by default, ownership checks, CSRF, CORS, injection, uploads, rate limiting, logging of sensitive data. Use when writing controllers, services or security configuration.
---

## Life Dashboard overrides (apply first)

- This project uses **session auth with an HttpOnly cookie** (Spring Session JDBC), CSRF via `CookieCsrfTokenRepository`, BCrypt; no JWT / OAuth2 (SPEC BR-AUTH-1..6).
- Ownership: every query is filtered by the current user id; foreign or missing resources return 404 (BR-GEN-1).
- File uploads: type checked by content (Apache Tika), max 10 MB (BR-FILE-1).

---

# Security

- Every endpoint is authenticated by default; public endpoints are explicitly whitelisted in the `SecurityFilterChain`.
- Authorization on every operation: URL rules plus `@PreAuthorize` for business-level checks, including **ownership checks** (users access only their own resources — prevents IDOR / Broken Access Control).
- Passwords: `PasswordEncoderFactories.createDelegatingPasswordEncoder()` (bcrypt by default). Never store or log plaintext passwords.
- APIs: OAuth2/OIDC resource server with JWT, or session auth for server-rendered sites. Short-lived access tokens; validate signature, issuer, audience, expiry.
- CSRF stays **enabled** for cookie/session/HTTP-Basic browser apps; disable only for APIs used exclusively with `Authorization: Bearer` tokens. `GET`/`HEAD`/`OPTIONS` never change state.
- CORS: explicit allowed origins, methods, headers — never `*` with credentials; enable via `http.cors(...)`.
- Keep Spring Security's default headers (HSTS, `X-Content-Type-Options`, frame options); add a Content-Security-Policy for web pages.
- Injection: only parameterized queries; never build SQL/JPQL/shell/LDAP from user input.
- Output encoding: rely on template auto-escaping (`th:text`, JSX); never render raw user HTML without sanitizing.
- SSRF: never fetch user-supplied URLs without a host allowlist and blocking of internal addresses.
- Uploads: validate size, content type, and name; never trust client file names or paths.
- Do not reveal whether an email/username exists in login or password-reset responses.
- Rate-limit authentication and expensive endpoints (token bucket); respond `429` + `Retry-After`.
- Actuator: only `health`/`info`/`prometheus` exposed; everything else disabled or protected.
- Never log secrets, tokens, passwords, card data, or personal data; minimize stored personal data (GDPR).
- Custom `AuthenticationEntryPoint` and `AccessDeniedHandler` return `ApiError` (see `errors.md`).
- Keep dependencies up to date; dependency vulnerability scanning runs in CI.
