# Commonplace — shared task list

A small collaborative To-Do List app built with the same classwork stack and visual language as the provided Express Project and React Project 7. The Express API stores shared tasks in MongoDB; the React page reads and changes that shared list.

## Run locally

1. Install Node.js and MongoDB Community Server, or create a MongoDB Atlas database.
2. Copy `.env.example` to `.env` and set `MONGO_URI` to a database connection string you control. Keep `.env` private.
3. Install dependencies with `npm install`.
4. In one terminal, start the API with `node server.js`.
5. In a second terminal, start the interface with `npm run dev` and open the local URL printed by Vite.

The API listens on port 3000 by default. The Vite development server forwards `/api` requests to it. Set `PORT` in `.env` to use another API port and change the proxy in `vite.config.js` to match.

## Task fields

MongoDB creates the unique ObjectId. A task has a required, trimmed title (up to 100 characters), optional description and due date, a completion flag defaulting to `false`, and automatic `createdAt` / `updatedAt` timestamps.

## API requests

Import `postman/ASW78-Tasks.postman_collection.json` into Postman, or use `api.http` in an HTTP client. Replace the collection's `taskId` variable after creating a task.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/tasks` | Create a task (201); invalid fields return 400 |
| GET | `/api/tasks` | List tasks (200) |
| GET | `/api/tasks?completed=true` | Filter completed tasks (also accepts `false`) |
| GET | `/api/tasks/:id` | Read one task (404 when absent) |
| PUT or PATCH | `/api/tasks/:id` | Validate and update supplied fields |
| DELETE | `/api/tasks/:id` | Delete a task (200); absent task returns 404 |

Unexpected errors are logged by the server and returned as a short JSON 500 response. Malformed JSON receives a 400 response. Invalid ObjectId syntax receives 400; a valid ID with no matching record receives 404.

## Project layout

```text
config/db.js               MongoDB connection
controller/taskController.js  Validation and CRUD actions
models/Task.js             Mongoose task schema
routes/taskRoutes.js       REST route map
server.js                  Express app and middleware
src/                       React interface
api.http                   Saved sample requests
postman/                   Postman collection
```

## Before submission

Use your own MongoDB connection string. Capture genuine screenshots of the running app and relevant source files, then add them to the report. Record the operational walkthrough in your own voice and screen session. Review the report, personalize it with your own implementation observations, and add your public repository URL after publishing the finished project.
