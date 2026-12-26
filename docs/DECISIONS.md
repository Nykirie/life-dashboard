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
| 2026-12-26 | New accounts start with 5 habits instead of 13; `POST /habits/starters` adds them to an account that has none | Owner decision: five are easier to keep than thirteen |
| 2026-12-26 | Notion import, Mac reminders, Apple Calendar sync and an AI assistant are back in scope; hosting is not | Owner decision for the 2027 plan; SPEC 7 updated |
| 2026-12-26 | Added `GET /habits/year` and the year heatmap on the home and habits pages | Owner asked for the year at a glance |
| 2026-12-26 | `GET /habits/month` nests the habit and leaves out `plannedDates` | The client derives planned days from `startDate` and `archivedAt`; one habit shape everywhere |
| 2026-12-26 | The percentage of a weekly habit counts every whole week the period touches | A target of "3 a week" has no meaning for part of a week |
| 2026-12-26 | Checking an archived habit returns 409 `habit.archived` | SPEC BR-HAB-2 forbids it but names no status |
| 2026-12-26 | The app image is built by a multi-stage Dockerfile, not by the frontend-maven-plugin | Backend builds and tests stay fast and need no Node |
| 2026-12-26 | Only `/api/**` and `/actuator/**` need a login; the page files are public | The login page is part of the same single-page app; it holds no personal data |
| 2026-12-26 | The daily app uses port 8090 and only listens on this computer | 8080 is used for development |
| 2026-12-26 | Habits are reordered with arrow buttons, and percent by month is a bar chart | Arrows also work with a keyboard; bars match the other percentages |
| 2026-12-26 | Registration is removed completely, not only switched off | Owner decision: the app has exactly one user; the account comes from `APP_INITIAL_USER_*` on the first start |
| 2026-12-26 | Images can be JPEG, PNG or WebP, not HEIC | Chrome cannot show HEIC |
| 2026-12-26 | Goals, vision sections and items are saved with `PUT` (the whole record) and `GET /goals` returns everything | Each has one small form; the filters work in the browser on a short list |
| 2026-12-26 | "→ Task" and "→ Habit" open the prefilled form; there are no `to-task`/`to-habit` endpoints | Cancelling must not leave a record behind |
| 2026-12-26 | An image is uploaded when its form is saved, and there is no `DELETE /files/{id}` | Files disappear with the last record that uses them (BR-FILE-4). If saving fails after the upload, the unused file stays on disk |
| 2026-12-26 | Notion data comes in through a general JSON import that skips titles already there; photos are added by hand | No Notion key in the app, no personal data in git, and loading twice is safe |
| 2026-12-26 | Mood and energy are two ratings from 1 to 5 without a note | One tap a day is easy to keep; words belong in the daily thought |
| 2026-12-26 | "Tasks done" in a month counts tasks by the day they were finished, in the user's time zone | It answers what was done that month, not what was planned |
| 2026-12-26 | The Mac reminder is a small window from `launchd`, set up by the script and not in Settings | The app runs in Docker and cannot reach macOS; a window needs no permission and its button opens the app |
| 2026-12-26 | Water, sleep and stretching are typed in by hand; no Apple Health or scale | Owner tracks nothing with a device; one or two taps are enough |
| 2026-12-26 | A workout, stretching, 2 l of water and 8 h of sleep tick their starter habit; undoing them removes only that automatic tick | The same fact is entered once, and a tick made by hand is never lost |
| 2026-12-26 | One missed day a week does not break a daily streak | A single bad day should not make the owner give up; the percentage still shows it |
| 2026-12-26 | A strict challenge fails only when a day before yesterday is unfinished | Yesterday can still be ticked in the morning |
| 2026-12-26 | A challenge rule can be linked to a starter habit and shares its tick; rules cannot be edited later | No double ticking; changing the rules midway would change past days |
| 2026-12-26 | Workout exercises are names with one row for sets, reps and weight; no exercise library or separate rows per set | Fast to log by hand; progress groups by name |
| 2026-12-26 | A planned meal keeps its own name and macros; text meals can have macros too | Deleting or changing a recipe must not rewrite what was eaten |
| 2026-12-26 | Bought items on the shopping list are remembered in the browser | They matter for one shopping trip |
| 2026-12-26 | The weekly review moves unfinished tasks to the next week and turns focus lines into tasks | The review should change the plan, not only describe the week |
| 2026-12-26 | Money also has monthly payments, savings goals, debts, "can spend today" and days without spending | Owner idea from the 2027 plan; one number a day is easier to follow than budgets per category |
| 2026-12-26 | The starter expense categories are the ones from the owner's Notion page; the migration replaces the old general ones | No expense could use a category before this change, and renamed categories are kept |
| 2026-12-26 | Money put into savings or a debt is not an expense | It is still kept out of what can be spent, and counting it twice would distort the balance |
| 2026-12-26 | Amounts have no currency column and no "covers period" fields | Everything is in the one currency from Settings; the period changed no report |
| 2026-12-26 | `GET /finance/month` returns the whole month with its transactions; filters and search work in the browser | One user has a short list for a month |
| 2026-12-26 | The look follows a sage and cream study planner chosen by the owner; `DESIGN.md` describes it | It replaces the brown look; a white one with pastel cards was tried first and not kept |
| 2026-12-26 | The font is Avenir Next from macOS | The app runs only on the owner's Mac; it has Cyrillic and nothing has to be downloaded |
| 2026-12-26 | The banner on the home screen is the picture from the vision board | One picture to set, and the vision is seen every day |
| 2026-12-26 | Areas are in a floating bar at the top, the pages of an area in a panel on the left | Asked for by the owner; the side menu had 12 pages in one list |
| 2026-12-26 | A habit percent is of the whole month or week, with the days still to come, and shows the count beside it | One done day read as 100%, which the owner found confusing; it now grows to 100% |
| 2026-12-26 | The weekly planner is a page of its own (`/week`); day, month and inbox stay on `/tasks` | Asked for by the owner: the planner should be only about the week |
| 2026-12-26 | The home screen holds everything done daily, each thing once, and opens the other pages | Asked for by the owner; the old one showed habits in four places |
| 2026-12-26 | Fitness and health are one area; mood and the habit tracker are in Review | Asked for by the owner |
| 2026-12-26 | The vision sections became goals and their items became steps; the old tables stay unused for now | Both pages answered the same question; the old tables are a way back if a copy went wrong |
| 2026-12-26 | The page `/tasks` is gone; tasks without a date stand below the week | Replaces the decision above that kept day, month and inbox; day is on the home screen |
| 2026-12-26 | The challenges and the vision board are switched on in Settings and hidden otherwise | Asked for by the owner |
| 2026-12-27 | Any number of challenges, each with its own days and rules; no ready-made one and no history | Asked for by the owner; it replaces the fixed 75 days |
| 2026-12-27 | A rule added to a running challenge counts from that day | Otherwise a strict challenge would fail at once |
| 2026-12-27 | The menu of an area scrolls away with the page | The owner did not want it to follow the scrolling |
| 2026-12-27 | The small month calendar left the home screen, with `monthDots`; "How was the day?" stands under the tasks and the goals under the food | The owner found it of no use; the weekly planner shows the same days |
| 2026-12-27 | Tasks and goals on the home screen hide what does not fit and say how many more there are; tasks go by priority | Asked for by the owner: the columns keep one height, and what is hidden is the least important |
