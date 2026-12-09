---
name: persistence
description: Persistence rules for JPA entities, repositories, N+1 prevention and database migrations. Use when creating or changing an @Entity, repository, specification or migration.
---

## Life Dashboard overrides (apply first)

- **Conflict resolved in favour of SPEC 1.4:** the schema is managed by **Liquibase** (YAML changesets in `db/changelog/changes/`, one file per module), not Flyway. Wherever the rules below say Flyway / `V{N}__x.sql`, read: a new Liquibase changeset; never edit an applied one; `ddl-auto=validate`.
- IDs are application-generated `UUID` (`common/BaseEntity`), not sequences; every user-owned table has `user_id` + index starting with it (SPEC 4.1).
- SPEC 4.1 also says: enums as `VARCHAR` with a `CHECK`, `snake_case` columns, `TIMESTAMPTZ` audit columns.

---

# Persistence — Entities, Repositories, Flyway

## Entities
- `protected` no-args constructor, class not `final`, wrapper types for IDs (`Long`, `UUID`).
- IDs: `GenerationType.SEQUENCE` with `allocationSize` (e.g. 50) on PostgreSQL; avoid `IDENTITY` when batch inserts matter. For UUIDs prefer time-ordered UUIDs (v7).
- Entities that can be edited concurrently have `@Version` (optimistic locking); conflicts map to 409.
- Auditing via a `@MappedSuperclass` base with `@CreatedDate`, `@LastModifiedDate`, `@CreatedBy`, `@LastModifiedBy` and `@EnableJpaAuditing`.
- **All associations `FetchType.LAZY`** — set it explicitly on `@ManyToOne`/`@OneToOne` (they default to EAGER).
- Bidirectional relations: the `@ManyToOne` side owns the FK; the other side uses `mappedBy`; `addX`/`removeX` helpers keep both sides in sync.
- `cascade` and `orphanRemoval = true` only for parent–child composition (order → order lines), never for independent aggregates.
- No `@ManyToMany` — model the join table as an entity. Unidirectional `@OneToMany` must use `@JoinColumn`.
- No Lombok `@Data`, `@EqualsAndHashCode`, `@ToString` on entities. `equals` compares the non-null ID via getters; `hashCode` returns a class-based constant.
- `@Enumerated(EnumType.STRING)`; `BigDecimal` with explicit `precision`/`scale` for money.
- Reference other aggregates by ID where possible.

## Repositories
- Extend `JpaRepository<Entity, Id>`; no business logic in repositories.
- Derived queries for simple cases, `@Query` (JPQL) for complex ones, `Specification` for dynamic filters, native SQL only when necessary — always with bound parameters, never string concatenation. Dynamic column names come from an allowlist.
- Read-heavy endpoints use DTO/interface **projections**.
- Prevent N+1: `JOIN FETCH`/`@EntityGraph` for single-entity loads; `@BatchSize`/`hibernate.default_batch_fetch_size` for paginated lists. Never `JOIN FETCH` a collection together with pagination.
- Bulk updates/deletes: `@Modifying @Query` (with `clearAutomatically = true` when entities are loaded) — not derived `deleteBy...` for large data sets.
- Use the return value of `save()`; do not call `save()` on an already managed entity inside a transaction.
- `@Lock(PESSIMISTIC_WRITE)` with a lock timeout only for high-contention rows; atomic `UPDATE ... WHERE` for counters.

## Database & Flyway
- **Flyway owns the schema.** Every change is a new file `src/main/resources/db/migration/V{N}__{description}.sql`; `ddl-auto=validate`.
- NEVER edit or delete an applied migration — add a new one.
- Migrations are backward compatible (expand → migrate data → contract): old and new app versions run side by side during deployment.
- Constraints in the DB: `NOT NULL`, `UNIQUE`, `CHECK`, foreign keys.
- Index foreign keys and columns used in frequent `WHERE`/`ORDER BY`; verify with `EXPLAIN (ANALYZE, BUFFERS)`. Large tables: `CREATE INDEX CONCURRENTLY` in its own non-transactional migration.
- Types: `numeric` for money, `timestamptz` for timestamps, `text`/`varchar(n)` with meaningful limits.
- `flyway.clean-disabled=true` everywhere except local development.
- HikariCP pool stays small: `maximumPoolSize × instances` < PostgreSQL `max_connections`.
