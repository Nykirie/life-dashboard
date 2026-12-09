---
name: testing
description: Testing rules: unit, MockMvc web slice, Testcontainers PostgreSQL, naming, deterministic tests. Use when writing or reviewing tests.
---

## Life Dashboard overrides (apply first)

- Backend integration tests extend `IntegrationTestBase` (shared Testcontainers PostgreSQL 18). Every endpoint needs: success, validation error, and **foreign resource -> 404** (SPEC 8.1).
- Frontend: Vitest + React Testing Library; Playwright for e2e. The en/bg key-parity test must stay green.

---

# Testing

- Test pyramid: many unit tests, fewer integration tests, very few end-to-end tests.
- **Unit** (JUnit + Mockito + AssertJ) for services and domain logic — no Spring context. Mock collaborators, not value objects.
- **Web slice:** `@WebMvcTest(XController.class)` + `MockMvc` + `@MockitoBean` for the service. Assert status, JSON (`jsonPath`), validation (400 with `fieldErrors`), and `ApiError` mapping. With security: `@WithMockUser` / `.with(jwt())`; test 401 and 403 too.
- **Persistence slice:** `@DataJpaTest` against **PostgreSQL via Testcontainers** (`@ServiceConnection`), never H2 — Flyway migrations run in tests.
- **Integration:** `@SpringBootTest` + Testcontainers for full flows; one shared container configuration.
- Names describe behavior: `create_whenEmailTaken_returnsConflict`. Arrange–Act–Assert, one behavior per test.
- Fast, independent, repeatable, deterministic: inject `Clock`, no `Thread.sleep` (use Awaitility), no shared mutable state or order dependence.
- Every bug fix comes with a regression test that fails before the fix.
- Cover edge cases: empty/null input, boundaries, duplicates, concurrent updates (optimistic lock), unauthorized and forbidden access.
- Coverage is a signal, not a goal; mutation testing (PIT) shows whether tests catch bugs.
