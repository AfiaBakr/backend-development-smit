# Employee Task Management API

REST API built with Node.js, Express and MVC architecture. Data is stored in memory, so it resets when the server restarts.

## Installation
```bash
npm install
```
Create a `.env` file in this folder:
```
PORT=3000
```

## Run
```bash
npm start      # normal
npm run dev    # restart on changes
```
The API runs at http://localhost:3000

## Task fields
`title`, `description`, `assignedTo`, `priority` (Low, Medium, High), `status` (Pending, In Progress, Completed), `dueDate` (YYYY-MM-DD). The `id` is generated automatically.

## API testing
In Postman, choose Import and select `postman_collection.json`. Restart the server, then run the collection from top to bottom.

| Method | Endpoint | Test | Expected status |
|---|---|---|---|
| GET | `/api/tasks` | Get all tasks | 200 |
| GET | `/api/tasks/1` | Get task by ID | 200 |
| POST | `/api/tasks` | Create task | 201 |
| PUT | `/api/tasks/4` | Replace task | 200 |
| PATCH | `/api/tasks/4` | Update selected fields | 200 |
| GET | `/api/tasks/status/In%20Progress` | Filter by status | 200 |
| GET | `/api/tasks/priority/high` | Filter by priority | 200 |
| GET | `/api/tasks/summary` | Task summary | 200 |
| GET | `/api/tasks/employee/Ali` | Tasks of an employee | 200 |
| GET | `/api/tasks/overdue` | Overdue tasks | 200 |
| DELETE | `/api/tasks/4` | Delete task | 200 |
| GET | `/api/tasks/999` | Task not found | 404 |
| GET | `/api/tasks/abc` | Invalid ID | 400 |
| POST | `/api/tasks` | Missing fields | 400 |
| POST | `/api/tasks` | Client cannot set ID | 400 |
| PUT | `/api/tasks/1` | PUT without body | 400 |
| PATCH | `/api/tasks/1` | Invalid PATCH value | 400 |
| GET | `/api/tasks/status/done` | Invalid status | 400 |
| POST | `/api/tasks` | Broken JSON | 400 |
| GET | `/api/unknown` | Unknown route | 404 |
