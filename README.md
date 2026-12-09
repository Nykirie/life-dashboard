# Life Dashboard

Personal life dashboard. See `SPEC.md`.

## Local development

```bash
cp .env.example .env
docker compose up db
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm run dev
```

Backend: http://localhost:8080 · Frontend dev server: http://localhost:5173
