---
name: spring-config
description: Spring DI and configuration rules: constructor injection, @ConfigurationProperties records, profiles, secrets, required application.yml settings. Use when editing config classes, application*.yml or @SpringBootApplication.
---

## Life Dashboard overrides (apply first)

- Spring Boot here is **4.2.x** (Jackson 3, `tools.jackson.*`), Java **25**, PostgreSQL **18**.
- Settings come from env variables listed in `.env.example` / SPEC 1.7; `app.*` properties are bound with `@ConfigurationProperties` records.
- Kubernetes / Prometheus parts do not apply (SPEC section 7); keep `management.endpoints.web.exposure.include: health`.

---

# Spring Core & Configuration

## Dependency injection & beans
- Constructor injection with `final` fields only; never field `@Autowired`.
- `@Component`/`@Service`/`@Repository`/`@RestController` for own classes; `@Bean` methods in `@Configuration(proxyBeanMethods = false)` classes for third-party objects.
- Multiple implementations: `@Primary` for the default, `@Qualifier` for a specific one, `List<T>`/`Map<String, T>` for strategy selection — no `switch` on type.
- **No circular dependencies.** Extract a third bean or use events; never enable `spring.main.allow-circular-references`.
- Prototype/request-scoped beans injected into singletons go through `ObjectProvider<T>` or a scoped proxy.
- No `ApplicationContextAware`/`BeanFactory` lookups in business code.
- The `@SpringBootApplication` class stays in the root package.

## Configuration
- `application.yml` for shared defaults; `application-{profile}.yml` for `dev`, `test`, `prod`.
- Custom settings are `@ConfigurationProperties` **records** with `@Validated` and Bean Validation constraints, so missing/invalid config fails at startup. `@Value` only for isolated single values.
- **Secrets are never committed.** Read them from environment variables (`${DB_PASSWORD}`), Kubernetes Secrets, or a secret manager. `.env` files are git-ignored.
- Profiles select infrastructure (DB, broker, log levels), not business behavior — use feature flags for behavior.
- Required settings:
  ```yaml
  spring:
    jpa:
      open-in-view: false
      hibernate.ddl-auto: validate
  server.shutdown: graceful
  management.endpoints.web.exposure.include: health,info,prometheus
  ```
