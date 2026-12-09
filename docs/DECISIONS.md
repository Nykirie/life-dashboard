# Decisions

| Date | Decision | Reason |
|---|---|---|
| 2026-12-09 | Latest stack: Spring Boot 4.2.0, Java 25, PostgreSQL 18, springdoc 3.2.1 (Jackson 3) | Owner asked for newest versions; supersedes SPEC 1.4 (Boot 3 / Java 21 / PG 16) |
| 2026-12-09 | Errors use the `ApiError` record, not `ProblemDetail` | Owner decision; SPEC BR-GEN-4 and project skills updated |
| 2026-12-09 | Added `SPEC.md` as a copy of the spec that was in `CLAUDE.md` | Repo structure in SPEC 1.6 expects `SPEC.md` |
| 2026-12-09 | Frontend uses the versions Vite scaffolds today (React 19, Tailwind 4, TypeScript 7, oxlint) instead of React 18 / ESLint | Latest stable; no spec requirement depends on React 18 APIs |
| 2026-12-09 | shadcn/ui components are added per feature when needed, not initialised upfront | Avoids unused code; Tailwind + Radix are enough for stage 0 |
