# Notes API

A small REST API for storing text notes. Originally built for Dicoding's back-end development course, using Hapi, PostgreSQL and Joi. The public edition keeps the original migrations and routes while adding automated tests.

## Run locally

Install Node.js 20+ and PostgreSQL. Create an empty database called notes (or use a different name in the configuration). Copy .env.example to .env, then replace the database username and password with your local values.

```bash
npm ci
npm run migrate -- up
npm start
```

The default server address is http://127.0.0.1:5000.

| Method | Endpoint | Action |
| --- | --- | --- |
| POST | /notes | Create a note |
| GET | /notes | List notes |
| GET | /notes/{id} | Read a note |
| PUT | /notes/{id} | Update a note |
| DELETE | /notes/{id} | Delete a note |

Example request body:

```json
{
  "title": "Example",
  "body": "A fictional note",
  "tags": ["demo"]
}
```

## Tests

Run npm test for the in-memory route tests. To exercise real PostgreSQL persistence, create a separate empty notes_test database, configure it in .env, apply the migrations, and set the RUN_DB_TESTS environment variable to 1 before running npm test again. The integration suite checks CRUD, invalid requests, and nonexistent IDs.

This is a local educational API. It does not implement user authentication or authorization, so it is not intended for direct public deployment.
