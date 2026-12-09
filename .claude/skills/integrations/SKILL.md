---
name: integrations
description: Rules for HTTP clients, messaging, scheduled jobs, caching, logging and observability. Use when writing *Client, *Job, *Scheduler or listener classes, or adding logging/metrics.
---

## Life Dashboard overrides (apply first)

- Relevant here mainly for `@Scheduled` jobs (recurring tasks generation, BR-TASK-7) and logging. Messaging, caching and Resilience4j are not needed in v1 (YAGNI); single instance, so ShedLock is optional.

---

# Integrations, Scheduling & Observability

## HTTP clients
- `RestClient` (built from the injected `RestClient.Builder`) or `@HttpExchange` interfaces for new synchronous code; never `RestTemplate` in new code.
- Always set connect and read timeouts; handle 4xx/5xx explicitly and translate them into domain exceptions.
- Retries only for idempotent operations, with exponential backoff + jitter; circuit breaker (Resilience4j) for unreliable dependencies.

## Messaging
- Consumers are idempotent (at-least-once delivery means duplicates) — track processed message IDs.
- DB write + publish atomically via the Transactional Outbox pattern.
- Messages are versioned DTOs (`record`), never entities.

## Scheduled jobs
- `@Scheduled` jobs are idempotent and protected against running on every instance (ShedLock or a single scheduler instance).
- `spring.task.scheduling.pool.size` > 1 when there are several jobs; cron expressions in configuration with an explicit `zone`.

## Caching
- Cache-aside with a TTL on every entry; never cache without an eviction/expiry strategy; never cache data the user isn't allowed to see across users.

## Logging & observability
- SLF4J (`@Slf4j`) with `{}` placeholders; exception as the last argument; never `System.out`.
- Levels: `ERROR` needs action, `WARN` handled anomaly, `INFO` business events, `DEBUG` diagnostics. Expected situations (validation, 404) are not `ERROR`.
- Every log line carries a trace ID (Micrometer Tracing puts `traceId`/`spanId` in MDC); propagate MDC to async threads with a `TaskDecorator`.
- Production logs are structured JSON to stdout.
- Liveness never depends on external systems; readiness includes only dependencies without which the instance is useless.
- Business metrics with Micrometer (`Counter`, `Timer`); no high-cardinality tags (user IDs, raw URLs).
