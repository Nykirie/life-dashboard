# Life Dashboard

Personal life dashboard: tasks, habits, goals, a vision page, a daily thought, mood and a monthly reflection. See `SPEC.md`.

## Daily use (Mac, Docker Desktop)

First time only: create the settings file and put your own email and password in it. The account is
created on the first start.

```bash
cp .env.example .env
```

Build, start and open the app at http://localhost:8090. Run it again after an update.

```bash
scripts/life-dashboard.sh start
```

Open it by itself at every login and every day at 08:30:

```bash
scripts/life-dashboard.sh autostart on 08:30
```

Ask every evening at 21:00 whether to open it and fill in the day (`remind off` stops that):

```bash
scripts/life-dashboard.sh remind on 21:00
```

`scripts/life-dashboard.sh autostart off` stops opening it by itself and `scripts/life-dashboard.sh stop` stops the app.
Your data stays in the Docker volume `dbdata`. `DB_PASSWORD` is fixed when that volume is first created.

### Import goals and vision

**Settings → Import** reads a JSON file. Goals and sections whose title is already there are skipped, so the
same file can be loaded twice. Keep such files in `local/`, which git ignores.

```json
{
  "goals": [{ "title": "Read 12 books", "tags": ["Improvement"], "targetDate": "2027-12-31" }],
  "visionSections": [
    { "title": "Learn to cook", "items": [{ "text": "A new recipe", "groupTitle": "Every week" }] }
  ]
}
```

## Local development

Without a `.env` file the development defaults are used.

```bash
docker compose up db
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm run dev
```

Backend: http://localhost:8080 · Frontend dev server: http://localhost:5173
