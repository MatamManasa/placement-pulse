# PlacementPulse — Internship & Placement Application Tracker

PlacementPulse is a full-stack MERN application for students managing internship, placement, and graduate job applications.

**Problem:** Students apply to many organizations and can miss deadlines or lose track of an opportunity's status.  
**Solution:** A central dashboard with MongoDB storage to track companies, positions, stages, priorities, deadlines, and notes.

## Features

- Create, read, edit, and delete application records with delete confirmation.
- Five status stages: Saved, Applied, Interview, Offer, and Rejected.
- Three priority levels; application date, location, deadline, optional job link, and notes.
- Dashboard showing total, active, interview, and offer counts; interactive pipeline.
- Upcoming and overdue deadlines for open applications.
- Search by company, role, or location; filter by stage and priority; sort by company, newest or deadline.
- Responsive interface, input validation, loading, empty, success and error states.
- Persistent data, REST API, automated tests and optional fictional demo records.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS, Lucide icons |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Configuration | dotenv |
| Testing | Node.js test runner, Fetch, mongodb-memory-server |
| Development | npm workspaces, concurrently, Git, GitHub Actions |

## Screenshots

Fictional example records, not real job listings.

![Application dashboard](docs/dashboard.png)

![New application form](docs/add-application.png)

[Mobile view](docs/mobile.png)

## Application architecture

```mermaid
flowchart LR
  A[React UI] -->|HTTP JSON /api| B[Express routes]
  B --> C[Controller]
  C --> D[Input validation]
  D --> E[Repository]
  E --> F[Mongoose model]
  F --> G[(MongoDB)]
  G --> F --> E --> C
  C -->|JSON response| A
```

React sends HTTP requests, never directly connects to MongoDB. Controllers validate incoming input and call the repository. The repository queries the Mongoose model and converts MongoDB documents into API response records. React updates state after a successful response.

```text
PlacementPulse/
├── client/src/
│   ├── components/     # Dashboard, table, add/edit and delete dialogs
│   ├── lib/            # API client, utility functions and tests
│   ├── App.jsx         # Application state and layout
│   └── styles.css
├── server/src/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Request/response handling
│   ├── middleware/     # Central error handler
│   ├── models/         # MongoDB schema
│   ├── routes/         # REST endpoints
│   ├── services/       # Repository and example data
│   ├── utils/          # Request validation
│   ├── app.js          # Express application
│   ├── index.js        # Persistent server
│   ├── seed.js         # Optional non-destructive demo seeding
│   └── demo.js         # Temporary MongoDB demo
├── server/test/        # API, validation, database tests
├── server/.env.example
├── docs/
├── .github/workflows/
├── package.json
└── package-lock.json
```

## Setup and installation

Requirements: Node.js 20.19+ (Node.js 22 LTS recommended), npm, Git, and MongoDB Community or Atlas for persistent mode.

From the repository root:

```bash
npm ci
```

### Option A — Quick demonstration without installing MongoDB separately

```bash
npm run demo
```

Open http://localhost:5000. The command builds React and starts Express with an isolated, actual MongoDB process and eight fictional records. The first run may download a MongoDB binary and needs internet access. Press Ctrl+C to stop. **All demo changes are discarded on shutdown.**

### Option B — Persistent mode (normal development)

1. Start your local MongoDB service or create a MongoDB Atlas connection.
2. Copy the example file.

   Windows PowerShell:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   macOS/Linux:

   ```bash
   cp server/.env.example server/.env
   ```

3. Configure server/.env:

   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/placement_pulse
   ```

   For Atlas, provide your own connection URI, database credentials, and network access settings. Keep server/.env private; Git ignores it. The development proxy expects port 5000; if changing it, update client/vite.config.js accordingly.

4. Optional: seed eight example records.

   ```bash
   npm run seed
   ```

   This only adds demo records to an empty database.

5. Run both development servers:

   ```bash
   npm run dev
   ```

   Frontend: http://localhost:5173  
   Backend health: http://localhost:5000/api/health

### Production build (local demonstration)

With MongoDB configured:

```bash
npm run build
npm start
```

Open http://localhost:5000. Express serves both the compiled React app and APIs from the same origin. This is a single-user assessment project, not an unrestricted public multi-user service.

## User workflow

1. Click New application and enter company, role and optional details.
2. Save the record; dashboard counts and table update.
3. Search, filter, sort or click a pipeline stage.
4. Edit via the pencil icon, change status or add notes.
5. Consult the deadline panel to prioritize upcoming work.
6. Delete a record with explicit confirmation.
7. Reload the page to fetch stored records from MongoDB again.

## REST API

JSON responses use the following routes (successful DELETE has no response body).

| Method | Route | Purpose | Success |
|---|---|---|---|
| GET | /api/health | Database/API health | 200 |
| GET | /api/applications | List, optional q and status filters | 200 |
| GET | /api/applications/:id | Find one | 200 |
| POST | /api/applications | Create | 201 |
| PATCH | /api/applications/:id | Update only supplied fields | 200 |
| DELETE | /api/applications/:id | Delete | 204 |

Example POST body:

```json
{
  "company": "Example Labs",
  "role": "Software Developer Intern",
  "status": "Applied",
  "priority": "High",
  "location": "Hyderabad",
  "notes": "Prepare React and Node.js fundamentals."
}
```

Successful responses envelope the stored record in a data property. Example validation error:

```json
{
  "error": {
    "message": "Please correct the highlighted fields.",
    "details": { "company": "This field is required." }
  }
}
```

Error status codes: 400 invalid data, query or ID; 404 missing resource or route; 413 oversized request; 503 unavailable database; 500 unexpected server errors.

### Data model

| Field | Rules |
|---|---|
| id | MongoDB ObjectId serialized as string |
| company | Required string, max 100 |
| role | Required string, max 120 |
| location | Optional string, max 100 |
| status | Saved, Applied, Interview, Offer, Rejected |
| priority | Low, Medium, High |
| deadline, appliedOn | Optional valid calendar date (YYYY-MM-DD) |
| applicationUrl | Optional HTTP(S) URL, max 500 |
| notes | Optional string, max 1500 |
| createdAt, updatedAt | Mongoose timestamps |

Calendar strings avoid timezone day shifts. The API rejects unknown properties before database access; Mongoose provides database schema validation.

## Testing and debugging

```bash
npm test         # 24 server validation/API tests + 8 client utility tests
npm run test:db  # 3 integration tests against a real temporary MongoDB
npm run build    # production bundle
```

Verified in the development environment: **35 automated tests passed**, the production build succeeded, and browser CRUD, reload persistence, filtering, mobile layout, and Express restart persistence were checked. Fast API tests use an injected test repository; database integration tests start real MongoDB and verify actual create, read, update, delete, search, and schema operations. See [testing details](docs/TESTING.md). GitHub CI is configured but will first run after the repository is published.

## AI development experience — Code0 assessment requirement

**Pending candidate completion:** The initial project was prepared with ChatGPT assistance. Code0 has not been run in the candidate's VS Code session, so Code0 usage is not claimed. Before submitting, install the required [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0), complete 3–5 actual development activities, and update this table with the real results. [Code0 activity log](docs/CODE0_ACTIVITY_LOG.md) contains five tailored activities with prompts and independent verification steps.

| Actual task performed with Code0 | How it helped | Independently verified | Final outcome |
|---|---|---|---|
| [Complete after using Code0] | | | |
| [Complete after using Code0] | | | |
| [Complete after using Code0] | | | |

Do not submit placeholders or fictional Code0 usage.

## Known limitations

- Single-user local tool; no authentication, user isolation, authorization, or email reminders.
- The dashboard fetches all records for local filtering; pagination is needed for large datasets.
- Demo data is temporary; persistent mode requires MongoDB.
- Not for confidential data or unrestricted public deployment without authentication, stronger access controls, rate limiting, and appropriate deployment configuration.

## Submission

After completing the Code0 tasks, push the source to a public GitHub repository and submit its URL. Do not commit secrets or personal data. See [START_HERE.md](START_HERE.md) for Windows-oriented instructions, and [implementation explanation](docs/EXPLANATION.md) to prepare for the interview.
