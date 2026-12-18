# Testing and debugging

Automated verification was performed on 18 December 2026 in the development environment, using Node.js v24.24.0.

| Command | Scope | Result |
|---|---|---|
| npm test | Backend validation and API behavior | 24 passed |
| npm test | Frontend stats/filter/date utility logic | 8 passed |
| npm run test:db | Real temporary MongoDB integration | 3 passed |
| npm run build | Vite production bundle | Successful |

**35 automated tests passed, 0 failed.**

Key cases: defaults and trimming; required fields; invalid values, dates and URLs; unknown fields; prototype field rejection; partial updates; ID/query validation; HTTP create/read/update/delete; health; malformed JSON; missing records; database unavailable; oversized requests; actual MongoDB persistence, literal search and schema validation; frontend grouping, filter combination, sorting and date calculations.

Fast API tests use an isolated test repository; MongoDB integration tests perform operations against actual MongoDB. The demo does not touch the user's persistent database.

## Live browser and server checks — verified

A headless Chromium run against the built application and real temporary MongoDB passed these checks:

- Loaded eight seeded MongoDB records and dashboard totals.
- Created a record and saw updated metrics.
- Reloaded the browser and confirmed the record persisted.
- Searched and filtered by status.
- Edited a record and confirmed the filter updated.
- Canceled a deletion; no record was removed.
- Confirmed deletion and restored the original eight demo records.
- Checked a 390px mobile viewport (no page-level horizontal overflow).
- Observed no unhandled browser JavaScript errors.

A separate persistent-mode verification seeded the same MongoDB database twice (second run skipped), created a record, stopped the Express server, restarted it with the same MongoDB URI, and confirmed that the record still existed.

Three screenshots in this folder were captured from the actual running app.

## Manual acceptance checklist (repeat before submitting)

1. Open seeded app. Confirm the eight records and dashboard.
2. Create a new record and fill company, role, status, priority, notes.
3. Reload and verify the record persists.
4. Search, filter, and sort.
5. Edit status and confirm pipeline changes.
6. Cancel deletion and verify the record is intact.
7. Confirm deletion and check the table.
8. Try empty required fields, and inspect Network tab responses.
9. Check narrow/mobile layout and keyboard controls.
10. Test persistent mode by stopping and restarting the application.
11. Repeat automated tests/build after Code0 edits.
