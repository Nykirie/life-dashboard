---
name: java-style
description: Java coding standards: naming, records, immutability, null handling, streams, exceptions, concurrency, money and time types. Use when writing or reviewing any Java code.
---

# Java Coding Standards

## Naming & readability
- Names reveal intent (`elapsedTimeInDays`, not `d`). Classes are nouns, methods are verbs. One word per concept across the codebase.
- No Hungarian notation, no `I` prefix on interfaces. Avoid vague names: `Manager`, `Helper`, `Util`, `Data`, `Info`.
- Methods are small, do one thing, at one level of abstraction. Prefer 0–2 parameters; group related parameters into a `record`.
- No boolean flag parameters — split into two methods.
- Command–Query Separation: a method either changes state or returns a value, not both (except idioms like `Deque.pop()`).
- No magic numbers/strings — named constants or enums.
- Comments explain **why**, not what. Public APIs get Javadoc describing the contract.

## Types & objects
- `record` for DTOs, value objects, and configuration properties.
- Prefer immutability: `final` fields, no setters on value objects, defensive copies (`List.copyOf`) for collection components.
- Declare collections by interface type (`List`, `Map`). No interface for a service with exactly one implementation unless it is a module boundary.
- Prefer composition over inheritance; inheritance only for a true "is-a" that honors the base contract (Liskov).
- `sealed` hierarchies + pattern-matching `switch` for closed sets of variants.
- Override `equals` and `hashCode` together, with the same fields.
- Money: `BigDecimal` from `String`/`valueOf`, compared with `compareTo`. Never `double`/`float`.
- Time: `java.time` only (`Instant` for timestamps, `LocalDate` for dates, explicit `ZoneId`). Inject a `Clock` bean.
- Enums persisted as `@Enumerated(EnumType.STRING)`.

## Null handling
- Never return `null` from public methods: `Optional<T>` for a single maybe-absent value, empty collections for "no results".
- `Optional` is a return type only — never a field, parameter, or collection wrapper.
- Prefer `orElseGet`/`orElseThrow` over `orElse` with an expensive default.
- Validate required arguments early with `Objects.requireNonNull` (fail fast).

## Streams & collections
- Streams for declarative transformations; plain loops when clearer. No side effects inside `map`/`filter`.
- `Collectors.toMap` always gets a merge function when keys can repeat.
- Never modify a collection while iterating it — use `removeIf` or an `Iterator`.
- `StringBuilder`/`String.join`/`Collectors.joining` for building strings in loops.

## Exceptions
- Unchecked domain exceptions extending the common `ApiException` (see `errors.md`).
- Never swallow exceptions; catch only where you can handle them meaningfully.
- When wrapping, always pass the cause.
- Never use exceptions for normal control flow.
- Log an exception once, where it is handled — not at every layer.

## Concurrency
- Executors, never raw `Thread`s; bounded pools and bounded queues.
- Spring beans are shared across request threads: no mutable instance fields holding request data.
- Prefer `java.util.concurrent` types (`ConcurrentHashMap`, `Atomic*`) over manual locks; release locks in `finally`.
- Never swallow `InterruptedException` — restore the interrupt flag.
