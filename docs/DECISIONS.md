# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-09 | Latest stack: Spring Boot 4.2.0, Java 25, PostgreSQL 18, springdoc 3.2.1 (Jackson 3) | Owner asked for newest versions; supersedes SPEC 1.4 (Boot 3 / Java 21 / PG 16) |
| 2026-12-09 | Errors use the `ApiError` record, not `ProblemDetail` | Owner decision; SPEC BR-GEN-4 and project skills updated |
| 2026-12-09 | Added `SPEC.md` as a copy of the spec that was in `CLAUDE.md` | Repo structure in SPEC 1.6 expects `SPEC.md` |
| 2026-12-09 | Frontend uses the versions Vite scaffolds today (React 19, Tailwind 4, TypeScript 7, oxlint) instead of React 18 / ESLint | Latest stable; no spec requirement depends on React 18 APIs |
| 2026-12-09 | shadcn/ui components are added per feature when needed, not initialised upfront | Avoids unused code; Tailwind + Radix are enough for stage 0 |
| 2026-12-09 | Login rate limit (BR-AUTH-6) is kept in memory per email | Single-instance deployment; move to the DB if it ever scales out |
| 2026-12-09 | Passwords use Spring's delegating encoder (bcrypt by default, stored with `{bcrypt}` prefix) | Satisfies BR-AUTH-1 and allows future algorithm upgrades without migration |
| 2026-12-09 | Login/logout/register are custom endpoints storing the SecurityContext in the session; principal name is the user UUID | JSON API for the SPA (no form login); `CurrentUser` reads the id from the authentication |
| 2026-12-09 | `user_settings` is created by `UserOnboardingService` with plain JDBC; entity added when a module reads it | No unused code before it is needed |
| 2026-12-09 | Session cookie `Secure` flag is controlled by `APP_COOKIE_SECURE` (default false) | Local HTTP development; set true when hosted behind HTTPS |
| 2026-12-09 | `PATCH /tasks/{id}` binds to a class with setters that record which fields were sent, not a record | An absent field (keep) must differ from an explicit `null` (clear category, priority, …); records cannot tell them apart |
| 2026-12-09 | Tasks reference categories by plain `category_id`; the API returns the id and the client joins with `/categories` | Avoids N+1 and keeps module packages decoupled; FK is `ON DELETE SET NULL` (BR-CAT-1) |
| 2026-12-09 | Categories report `usageCount` (records that lose the category on delete) | The delete dialog must show the affected count (BR-CAT-1) without a second endpoint |
| 2026-12-09 | `PUT /categories/order` requires the complete list for the kind (else 400 `category.order.incomplete`) | Partial lists would give positions that collide with the other categories |
| 2026-12-09 | Category name uniqueness (BR-CAT-2) also compares against the readable form of system keys (`GOING_OUT` → "going out") | The backend does not know translations; this prevents the visible duplicates in English |
| 2026-12-09 | Range queries (`GET /tasks`) are limited to 400 days | Prevents unbounded reads; the month view needs about 42 days |
| 2026-12-09 | Hand-written `from(entity)` mappers for the first DTOs; MapStruct stays available | Mappings are trivial so far; revisit when a DTO needs real mapping logic |
| 2026-12-09 | Task filters (status, categories) are applied in the browser on the loaded range; the API filters stay available | One cached query per period keeps tab and filter switches instant; ranges are small |
| 2026-12-09 | The day view loads its week and month too, to show the WEEK/MONTH tasks of the period (SPEC 3.2 "This week / This month") | WEEK and MONTH tasks are stored on the first day of their period, which can be outside the day's own range |
| 2026-12-09 | Week view uses 7 columns from the `xl` breakpoint; narrower screens use 2 columns / a list | Seven columns do not fit next to the sidebar below ~1280px |
