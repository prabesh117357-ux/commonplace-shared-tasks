# Commonplace: A Shared To-Do List REST API

**Student:** [Your name]  
**Course:** CSe 230  
**Instructor:** [Instructor name]  
**Date:** [Submission date]  
**Public repository:** https://github.com/prabesh117357-ux/commonplace-shared-tasks

---

## Introduction

Commonplace is a collaborative task list built around a small REST API. Its purpose is to let people add tasks, review a shared list, update task status, and remove tasks when they are no longer needed. The interface is intentionally calm and simple: it uses a warm off-white background, muted greens, restrained serif headings, and a task list with a compact add form. This direction follows the visual choices in the supplied React Project 7 classwork while using the existing Express Project's JavaScript, Express, and Mongoose structure.

The work demonstrates how a browser interface can communicate with server routes that operate on persistent records. The API separates database connection, task schema, request handling, and URL routing into their own files. Express middleware parses JSON and handles unexpected errors centrally. Express documents middleware as functions that can inspect a request, change the response, and pass control through the request cycle (Express.js, n.d.). This structure makes each task action easier to follow.

**Figure 1. Application output**  
*[Insert a genuine screenshot of the running Commonplace page with at least one task visible.]*

## Implementation details

### Data model and persistence

The task schema is defined in `models/Task.js`. MongoDB supplies the unique ObjectId, and each record includes a required title, optional description, completion status, optional due date, and creation and update timestamps. The title is trimmed, limited to 100 characters, and required. The completion status defaults to `false`. Mongoose's `timestamps` schema option adds `createdAt` and `updatedAt` and maintains them during supported updates (Mongoose, n.d.).

The database connection is kept in `config/db.js`. The application reads `MONGO_URI` from the environment rather than embedding credentials in source code. A local MongoDB URI can use `mongodb://127.0.0.1:27017/asw78_tasks`; an Atlas URI can be substituted in the private `.env` file.

### Routes and request validation

The routes in `routes/taskRoutes.js` map `POST` and `GET` to `/api/tasks`, and `GET`, `PUT`, `PATCH`, and `DELETE` to `/api/tasks/:id`. The controller in `controller/taskController.js` validates incoming fields before writing to MongoDB. It rejects missing or blank titles, titles longer than 100 characters, incorrect field types, malformed completion filters, and unsupported fields. It also checks the URL identifier before database lookup.

Creating a valid task returns `201 Created` and the task object. Listing returns a JSON array and can filter through `?completed=true` or `?completed=false`. Reading an absent but well-formed identifier returns `404 Not Found`; malformed identifier syntax returns `400 Bad Request`. Updates return the saved task, while deletion returns a success message and deleted record. The browser uses these routes to add tasks, toggle completion with `PATCH`, and remove tasks.

**Figure 2. API and model source**  
*[Insert a genuine screenshot of `models/Task.js` and `routes/taskRoutes.js` in your editor.]*

### Middleware and error responses

`server.js` configures `express.json()` with a small body limit, mounts the task router, and installs a final not-found handler and a four-argument error handler. Malformed JSON receives a 400 response. Unexpected errors are logged on the server and returned to the client as a short JSON message, without exposing a stack trace. Express identifies error handlers by their four-argument `(err, req, res, next)` signature (Express.js, n.d.).

The React page sends JSON requests to `/api/tasks`. During local development, Vite forwards those paths to the Express server on port 3000. The interface includes filters for all tasks, unfinished tasks, and completed tasks. Counts and empty states update based on the saved list. The browser refresh action reloads from MongoDB, so records persist beyond a single page session.

## Results

The project folder includes the Express entry point, MongoDB model, database connection, route and controller modules, React interface, `.env.example`, Postman collection, and `api.http` sample requests. The implementation provides create, list, filter, read-one, update, and delete endpoints. It includes request validation, timestamped persistence, JSON parsing, and centralized error handling. Setup steps and endpoint behavior are documented in the project README.

**Figure 3. API request and response**  
*[Insert a genuine Postman screenshot showing a successful create or update response and its status code.]*

**Figure 4. Application state after an update**  
*[Insert a genuine screenshot showing a task completed in the app, with the updated count or filter visible.]*

For the operational walkthrough, demonstrate the application with the API and database running: create a task, show it in the list, switch between filters, mark it complete, refresh to show persistence, and delete it. Then show the Postman collection or HTTP file and one useful validation or not-found response. Do not show the private `.env` value in the recording.

## Conclusion

Commonplace connects a straightforward React page to an Express and MongoDB API. The schema keeps task records consistent, the controller covers the expected task operations, and the response codes distinguish successful requests from validation and missing-record errors. The interface keeps the focus on the shared list and offers a small set of actions that map directly to the API.

Before submission, I will run the application against my own database, capture the four screenshots above, record the walkthrough in my own screen session, add my name and submission details, and publish the completed code to my public GitHub account. I will then add the repository URL to this report and confirm that it opens without authentication.

## References

Express.js. (n.d.). *Using middleware*. https://expressjs.com/en/guide/using-middleware/

Mongoose. (n.d.). *Mongoose timestamps*. https://mongoosejs.com/docs/timestamps.html
