# TaskFlow — Microservices Demo

A small event-driven microservices system: three Node.js/Express services backed by MongoDB and
RabbitMQ, fronted by a React dashboard.

## Architecture

```
                ┌──────────────┐
                │   frontend    │  React (Vite) dashboard — :3000
                └───────┬──────┘
       ┌────────────────┼────────────────────┐
       ▼                ▼                     ▼
┌──────────────┐ ┌──────────────┐   ┌────────────────────┐
│ user-service │ │ task-service │   │ notification-service│
│    :3001     │ │    :3002     │   │        :3003        │
└──────┬───────┘ └──────┬───────┘   └──────────┬──────────┘
       │                │  publishes              │ consumes
       │                │  "task-created"         │ "task-created"
       ▼                ▼                         │
   ┌────────┐      ┌──────────┐             ┌─────┴─────┐
   │ MongoDB │◄────│ RabbitMQ │────────────►│  RabbitMQ │
   └────────┘      └──────────┘             └───────────┘
```

- **user-service** (`:3001`) — CRUD for users, persisted to MongoDB (`users` DB).
- **task-service** (`:3002`) — creates tasks, persists them to MongoDB (`tasks` DB), and publishes a
  `task-created` message to RabbitMQ for every task that's created.
- **notification-service** (`:3003`) — consumes the `task-created` queue, keeps an in-memory feed of
  the most recent events, and exposes them over `GET /notifications` for the dashboard to poll.
- **frontend** (`:3000`) — a React dashboard for creating users/tasks and watching notifications
  arrive in (near) real time.

## Running it

Requires Docker and Docker Compose.

```bash
docker compose up --build
```

This starts MongoDB, RabbitMQ (management UI at http://localhost:15672, guest/guest), and all four
application services. Once everything is up:

- Dashboard: http://localhost:3080
- user-service API: http://localhost:3001/users
- task-service API: http://localhost:3002/task
- notification-service API: http://localhost:3003/notifications

## Try the flow end to end

1. Open the dashboard and add a user on the **Users** page.
2. Go to **Tasks**, create a task and assign it to that user — this saves the task and publishes a
   `task-created` event to RabbitMQ.
3. Open **Notifications** — within a few seconds the new event shows up, proving the message made it
   from `task-service` → RabbitMQ → `notification-service`.

## Configuration

Each service reads its connection strings from environment variables, falling back to the
docker-compose defaults:

| Variable        | Default                          | Used by                                   |
|-----------------|----------------------------------|-------------------------------------------|
| `MONGO_URI`     | `mongodb://mongo:27017/<db>`     | user-service, task-service                |
| `RABBITMQ_URL`  | `amqp://rabbitmq_node`           | task-service, notification-service        |
| `PORT`          | service-specific (3001/3002/3003)| all backend services                       |

The frontend reads its API base URLs from `VITE_USER_API`, `VITE_TASK_API`, and
`VITE_NOTIFICATION_API` (defaulting to `http://localhost:3001/3002/3003`).

## Local development (without Docker)

Run MongoDB and RabbitMQ yourself (or via `docker compose up mongo rabbitmq`), then in separate
terminals:

```bash
cd user-service && npm install && node index.js
cd task-service && npm install && node index.js
cd notification-service && npm install && node index.js
cd frontend && npm install && npm run dev
```
