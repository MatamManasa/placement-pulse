# Code0 development activity log

This is a work plan, **not a claim of Code0 usage**. The assignment requires 3–5 development activities using Frigga's Code0 VS Code extension. Install it, open the project, and complete at least three of the following tasks using its available assistance features. Record what actually occurred.

## 1. Understand architecture and data flow

Files: client/src/App.jsx, client/src/lib/api.js, server/src/routes/applications.js, server/src/controllers/applications.js, server/src/services/applicationRepository.js, server/src/models/Application.js.

**Prompt:** Explain the path of a new application from the React form through POST, Express route, controller, validation, Mongoose model, MongoDB, and JSON response. Identify which layer owns each responsibility. Do not change code yet.

**Independent verification:** Open the named files, follow each function, create a record, inspect the Network tab for HTTP 201 and its returned ID, and explain the flow in your own words.

## 2. Review API validation

Files: server/src/utils/validation.js, server/src/middleware/errorHandler.js, server/test/validation.test.js.

**Prompt:** Review request validation for required fields, calendar dates, unsafe URL protocols, unknown MongoDB operators, and partial updates. Suggest a meaningful edge-case test or fix and explain why.

**Independent verification:** Inspect the suggestion; apply only correct changes, run npm test, and use an invalid request to verify a 400 with meaningful errors. Record the real change or reason for rejecting the suggestion.

## 3. Improve React form accessibility

Files: client/src/components/Dialogs.jsx, client/src/styles.css, client/src/App.jsx.

**Prompt:** Review the Add/Edit dialog for usability, keyboard accessibility, errors and duplicate submissions. Suggest a focused improvement compatible with the existing structure and explain its tradeoffs.

**Independent verification:** Use Tab, Escape, required inputs and submit. Confirm create/edit and cancellation work. Run npm run build.

## 4. Verify MongoDB CRUD and search

Files: server/src/models/Application.js, server/src/services/applicationRepository.js, server/test/database.test.js.

**Prompt:** Review MongoDB integration and the database tests. Explain why temporary MongoDB is isolated and why regex characters are escaped in search. Suggest a test confirming PATCH cannot overwrite an unspecified field or store an invalid status.

**Independent verification:** Review suggested changes, run npm run test:db, confirm valid operations affect MongoDB and invalid requests do not.

## 5. Refactor or debug frontend filters and deadlines

Files: client/src/lib/applications.js, client/src/lib/applications.test.js, client/src/components/ApplicationTable.jsx, client/src/components/Dashboard.jsx.

**Prompt:** Review combined filtering, date sorting and overdue deadline calculation. Identify a real edge case or maintainability improvement and propose a focused unit test.

**Independent verification:** Run npm test, test filters in the browser and compare calculated deadline counts with actual records. Accept only changes you understand.

---

## Actual activity recording template

Copy this section for each completed activity (3–5 times).

- Date and task:
- Files involved:
- Actual prompt sent to Code0:
- How Code0 actually helped:
- What I independently checked (commands, code, results):
- Final outcome (change/test result, or explanation of rejected advice):
- Optional evidence (screenshot or commit hash; never include secrets):

Update the README's Code0 experience table with your actual outcomes. Do not paste these planned prompts as evidence of usage.
