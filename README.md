# To-Do List API

A MongoDB-backed REST API for managing tasks shared by workspaces, built with
Express and Mongoose.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB connection URI

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`, then set `MONGODB_URI`, `PORT`, and
   optionally `CORS_ORIGIN`. The provided defaults connect to a local MongoDB
   database named `to_do_list`.
   Set `CORS_ORIGIN` to a comma-separated list of trusted browser origins.
3. Start the server:

   ```sh
   npm start
   ```

For development with automatic restarts, run `npm run dev`.

The server listens on `http://localhost:3000` by default. `GET /health` checks
that the API process is responding.

## Project structure

```text
src/
  app.js
  server.js
  config/db.js
  controllers/taskController.js
  middleware/errorMiddleware.js
  models/Task.js
  routes/taskRoutes.js
tests/
docs/
```

`src/app.js` configures Express and routes; `src/server.js` connects to MongoDB
and starts listening. The test suite imports the app without starting a second
server.

## Endpoints

All task endpoints are under `/api/tasks`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/api/tasks` | List tasks |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks/:id` | Get a task |
| `PATCH` | `/api/tasks/:id` | Update a task |
| `DELETE` | `/api/tasks/:id` | Delete a task |

Task fields:

- `title` (required): 1–200 characters
- `description` (optional): up to 2,000 characters
- `completed` (optional): boolean, defaults to `false`
- `priority` (optional): `low`, `medium`, or `high`; defaults to `medium`
- `dueDate` (optional): ISO date string or `null`
- `workspaceId` (optional): workspace identifier; defaults to `default`
- `assignee` (optional): collaborator identifier
- `collaborators` (optional): up to 50 collaborator identifiers

Create a task with JSON such as:

```json
{
  "title": "Plan the week",
  "workspaceId": "product-team",
  "assignee": "alex",
  "collaborators": ["sam", "jordan"],
  "priority": "high"
}
```

List tasks with optional `workspaceId` and `completed=true|false` query
parameters. Invalid input and malformed task IDs return `400`; missing tasks
return `404`. Successful creation returns `201`, and successful deletion
returns `204`. Unexpected server/database errors return a generic `500` JSON
response; server-side logs retain error details. Example requests for all five
CRUD operations are available in [api.http](./api.http).

## Collaboration and deployment notes

Workspace and collaborator fields let the API persist shared assignment
metadata. This assignment API does not include user accounts, authentication,
or authorization, so it must not be exposed as a production multi-tenant
service without adding authenticated workspace membership checks.

The database setup and submission walkthrough are documented in
[docs/SETUP.md](./docs/SETUP.md). The project report template is
[docs/PROJECT-REPORT.md](./docs/PROJECT-REPORT.md).
