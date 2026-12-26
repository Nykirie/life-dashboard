# Contributing

## Workflow

1. Branch from an up-to-date `main`. Never commit to `main` directly (it is protected).
2. One pull request per epic (backend, frontend, tests and docs together). Small fixes are commits on the current epic's branch, not pull requests of their own.
3. Before merging, CI (`backend`, `frontend`, `PR title`) must be green.
4. **Squash merge** only. The PR title becomes the commit on `main`, so it must be a Conventional Commit.
5. The branch is deleted automatically after the merge.

## Branch names

`<type>/<short-kebab-description>`, for example `feat/auth-login`, `fix/habit-streak-today`, `chore/bump-spring-boot`.
Types are the same as commit types.

## Commits and PR titles (Conventional Commits)

`type(scope): summary` in the imperative, lower case, no trailing period.

| Type | Use for |
|---|---|
| `feat` | new behaviour |
| `fix` | bug fix (with a regression test) |
| `refactor` | no behaviour change |
| `test` | tests only |
| `docs` | documentation |
| `chore` / `build` / `ci` | tooling, dependencies, pipelines |
| `perf` | performance |

Scopes follow modules: `auth`, `tasks`, `habits`, `dashboard`, `backend`, `frontend`, `deps`...
Breaking changes: `feat(api)!: ...` and a `BREAKING CHANGE:` footer.
The body explains **why**, not what.

## Definition of done

- `cd backend && ./mvnw verify` passes.
- `cd frontend && npm run lint && npm run typecheck && npm test` passes.
- Schema changes are a new Liquibase changeset; applied changesets are never edited.
- Behaviour decisions not covered by `SPEC.md` are logged in `docs/DECISIONS.md`.
