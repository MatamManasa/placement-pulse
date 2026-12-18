# Implementation explanation — interview review

## Why this project?

Students often manage multiple internships and placement applications. This project centralizes them, helps prevent missed deadlines and visualizes progress. The single-user scope makes it achievable and maintainable for the assessment.

## What is MERN?

- MongoDB: document database storing application records.
- Express.js: HTTP routing and middleware.
- React.js: interface, components, controlled forms and state.
- Node.js: JavaScript runtime for the server.
- Mongoose (additional): ODM defining a schema and performing database queries.

## Complete create workflow

1. ApplicationDialog has controlled inputs. React useState keeps values and displays error details.
2. App.jsx calls api.create(form), which sends a POST to /api/applications with JSON.
3. express.json parses the request. The Express route calls the controller.
4. validateApplication checks required fields, types, length, enum values, calendar dates, URL scheme and unknown fields; it produces an allowlisted object.
5. applicationRepository.create calls Application.create(data). Mongoose writes the document to MongoDB, which assigns an ObjectId; Mongoose creates timestamps.
6. The controller returns 201 and the record in the data field. The repository serializes the ID as a string.
7. React inserts the returned record, recalculates the dashboard, closes the form, and announces success.
8. If the request fails, the form remains open and displays the error.

## CRUD operations

| Operation | HTTP | Mongoose |
|---|---|---|
| Create | POST /api/applications | Application.create(data) |
| Read all | GET /api/applications | Application.find(filter).sort(...).lean() |
| Read one | GET /api/applications/:id | Application.findById(id).lean() |
| Update | PATCH /api/applications/:id | findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }) |
| Delete | DELETE /api/applications/:id | Application.findByIdAndDelete(id) |

PATCH changes only supplied fields, while PUT typically replaces the resource. runValidators enforces schema rules during updates; new returns the updated record. lean returns plain objects for reads.

## Where is data stored?

The server reads MONGODB_URI from server/.env. By default the database is placement_pulse and the collection is applications. Use MongoDB Compass with your configured URI or GET /api/applications to inspect records. Optional demo mode uses a separate temporary database and discards changes on shutdown.

## Dashboard calculations

getStats groups by status, derives total, active (Applied + Interview), interview, and offer counts. getUpcoming keeps dated open records, excludes Offer/Rejected, sorts by deadline and calculates relative days. filterApplications combines company/role/location search, status, priority and sorting without changing original state.

The backend accepts optional q and status filters too. The frontend fetches all records for this small dashboard so totals aren't distorted by filters and local interactions don't require repeated requests.

## Validation, errors and code quality

- React uses native date, URL, required and length controls. Backend validation is authoritative because a caller can bypass the UI.
- Mongoose validates schema fields. Unknown fields and MongoDB operators are excluded.
- An invalid ObjectId gives 400, a valid missing resource gives 404.
- A centralized Express handler sends JSON errors, not exposed stack traces. Helmet provides common response headers and requests have a JSON size limit.
- Credentials live in an ignored environment file, not Git.
- Routes own URLs/methods; controllers own request-response logic; repositories own persistence; models own schemas. A dependency-injected repository makes API testing easier.
- This is not a complete production authorization/security architecture.

## Testing

npm test covers backend validation, HTTP behavior using an injected test repository, and frontend data logic. npm run test:db starts an isolated actual mongod process and verifies API results against stored documents. npm run build checks the frontend compiles.

## Practice interview questions

1. Why MongoDB instead of an array? Persistence and query capabilities.
2. Why does React not connect directly to MongoDB? The backend holds credentials and controls validation and data access.
3. What happens if a required field is missing? It returns HTTP 400 with an error; the UI stays open.
4. Why HTTP 201 for creation and 204 for deletion? Resource created vs successful response with no body.
5. Why use PATCH? Update only supplied fields.
6. Why store dates as YYYY-MM-DD? Avoid timezone day shifts for calendar-only values.
7. What is needed for multi-user production? Authentication, authorization, user-scoped queries, pagination, rate limits, deployment, and monitoring.
8. Which 3–5 activities did you actually perform with Code0? Explain the prompts, accepted/rejected suggestions, independent checks, and outcomes.
