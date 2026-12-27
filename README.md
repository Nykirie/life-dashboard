# Life Dashboard

Personal life dashboard: tasks, habits, goals with steps, a vision board, a daily thought, mood, workouts, stretching,
meals, challenges, money, a weekly review and a monthly reflection. See `SPEC.md`, and
`DESIGN.md` for how it looks.

Vibe coded with [Claude](https://claude.com/claude-code) from the requirements in `SPEC.md`.

**Stack:** Java 25, Spring Boot 4, PostgreSQL, Liquibase · React, TypeScript, Vite

![Home screen of Life Dashboard with sample data](docs/screenshot.png)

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

### Import

**Settings → Import** reads a JSON file. Anything whose title or name is already there is skipped, so the same
file can be loaded twice. Every part is optional. Keep such files in `local/`, which git ignores.

```json
{
  "goals": [
    {
      "title": "Learn to cook",
      "tags": ["Improvement"],
      "targetDate": "2027-12-31",
      "steps": [{ "text": "A new recipe", "groupTitle": "Every week" }]
    }
  ],
  "workoutPlans": [{ "name": "Day 1", "exercises": [{ "name": "Squat", "sets": 4, "reps": 12 }] }],
  "stretches": [{ "name": "Cat stretch", "description": "Round the back", "areas": ["UPPER_BACK"] }],
  "recipes": [{ "name": "Soup", "difficulty": "EASY", "macros": { "calories": 320, "protein": 12 } }],
  "nutritionTargets": { "calories": 1700, "protein": 120, "carbs": 150, "fat": 60, "fiber": 30 }
}
```

## Local development

Without a `.env` file the development defaults are used.

```bash
docker compose up db
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm run dev
```

Backend: http://localhost:8080 · Frontend dev server: http://localhost:5173 (errors of the page are also printed in its output)
