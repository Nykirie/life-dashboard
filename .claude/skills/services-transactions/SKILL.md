---
name: services-transactions
description: Service layer rules: business logic placement, @Transactional usage, domain events, async. Use when writing or reviewing *Service classes.
---

## Life Dashboard overrides (apply first)

- Always inject `java.time.Clock`; "today" is computed in the user's time zone (BR-GEN-2).
- Return DTOs mapped inside the transaction (MapStruct), never lazy entities.

---

# Service Layer, Transactions & Events

## Responsibilities
- Services own business logic, orchestration, and transaction boundaries. No HTTP types (`HttpServletRequest`, `ResponseEntity`, status codes).
- Keep services focused (single responsibility). Rich behavior (invariants, state transitions) belongs on the entity — `order.cancel()`, not `order.setStatus(CANCELLED)` from the service.
- Return DTOs (or domain objects mapped inside the transaction) — never let lazy entities escape to the web layer.

## Transactions
- `@Transactional` on service methods only; `@Transactional(readOnly = true)` for reads.
- Keep transactions short. Never call slow external systems (HTTP APIs, email, file storage) inside a transaction — call before, or publish an event handled `AFTER_COMMIT`. Use `TransactionTemplate` when only part of a method must be transactional.
- Domain exceptions are unchecked (they roll back). Use `rollbackFor` only deliberately.
- Do not catch and swallow exceptions from a joined (`REQUIRED`) transactional call — it causes `UnexpectedRollbackException`.
- `REQUIRES_NEW` only for truly independent work (e.g. audit log) and only with a connection pool larger than the number of concurrent threads.
- Do not call a `@Transactional` method via `this` — move it to another bean.
- Isolation stays at the database default (`READ_COMMITTED`); resolve concurrency with `@Version` or explicit locks (see `persistence.md`).

## Events & side effects
- Side effects (emails, notifications, integration messages) go through domain events: `ApplicationEventPublisher` + `@TransactionalEventListener(phase = AFTER_COMMIT)`.
- An `AFTER_COMMIT` listener that writes to the DB needs `@Transactional(propagation = REQUIRES_NEW)`.
- When a DB write and a broker publish must be atomic, use the Transactional Outbox pattern.

## Async
- `@Async` methods return `CompletableFuture<T>` (not `void`) when the caller needs the result or error, and run on a dedicated, bounded `ThreadPoolTaskExecutor` per workload type.
- `@Async` methods do not see the caller's transaction or security context; propagate MDC/security context with a `TaskDecorator`.
