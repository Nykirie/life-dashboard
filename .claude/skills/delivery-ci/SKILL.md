---
name: delivery-ci
description: Build, CI and Docker rules: Maven BOM versions, CI pipeline, secrets, multi-stage Docker. Use when editing pom.xml, Dockerfile, docker-compose or GitHub Actions.
---

## Life Dashboard overrides (apply first)

- Maven lives in `backend/` (use `./mvnw` there); frontend CI uses `npm ci && npm run lint && npm run typecheck && npm test`.
- Kubernetes and monitoring are out of scope for v1 (SPEC section 7); Dockerfile, compose and GitHub Actions are enough.

---

# Build, CI & Delivery

- `pom.xml` is the single source of truth for dependencies; versions come from the Spring Boot parent/BOM — don't override managed versions without a reason in a comment.
- CI runs on every PR: compile → static analysis (Checkstyle/PMD/SpotBugs or SonarQube quality gate) → tests (incl. Testcontainers) → build. A red pipeline is fixed first.
- Secrets only in CI secret variables, never in workflow files.
- Docker: multi-stage build, non-root user, no secrets baked into the image, `-XX:MaxRAMPercentage=75`.
- Kubernetes: liveness/readiness probes on `/actuator/health/liveness` and `/readiness`, resource requests/limits, config via ConfigMaps/Secrets.
- Dependency updates and vulnerability scanning are automated.
