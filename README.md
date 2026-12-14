# Hangout organizer

Create a poll with several date/time options, share the link, and let friends vote.

## Structure

```
apps/
  backend/    Kotlin + Spring Boot (Gradle) REST API, MongoDB persistence
  frontend/   Next.js (App Router)
docker-compose.yml
```

## Run everything

```
docker compose up --build
```

Open http://localhost:3000 (override with `FRONTEND_PORT`). The browser calls the backend directly at
http://localhost:8080 (override with `BACKEND_PORT`), which talks to MongoDB (data kept in the `mongo-data` volume).

## Local development

```
docker run -d -p 27017:27017 mongo:8     # MongoDB for local development
cd apps/backend && ./gradlew bootRun    # http://localhost:8080 (MONGODB_URI, CORS_ALLOWED_ORIGINS to override)
cd apps/frontend && npm install && npm run dev   # http://localhost:3000 (NEXT_PUBLIC_API_URL to override)
```

Backend tests: `cd apps/backend && ./gradlew test`.

## API

| Method | Path | Body | Notes |
| --- | --- | --- | --- |
| POST | `/api/events` | `{ title?, organizerName, options: [ISO-8601 instants, 2+] }` | Returns the event incl. its `id` (share `/e/{id}`) |
| GET | `/api/events/{id}` | | Event with options and who voted for each |
| POST | `/api/events/{id}/votes` | `{ voterName, optionIds: [..] }` | Voting again with the same name (case-insensitive) replaces that vote |

