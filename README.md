# Job board starter

A small job board for an insiderOne work sample. It is made up: the jobs and
companies are not real.

## Run it

You need Node 20 or newer. There are no packages to install.

```
npm start      # then open http://localhost:3000
npm test       # runs the tests in test/
```

## What is here

- `server.js`: the web server. `GET /api/jobs?q=` lists jobs, `GET /` serves the page.
- `lib/jobs.js`: reading and searching the jobs. Pure functions.
- `jobs.json`: the jobs.
- `public/`: the page and its script.
- `test/`: tests, using Node's built-in test runner.

## Your task

See the work sample brief on insiderOne: add saved jobs (save, list, remove),
with tests, and add a short section to this README about what you built.

## Saved Jobs Feature

### What I built

Added functionality to save, view and remove jobs from the job board.

- Save button for each available job.
- Separate Saved Jobs section with a dynamic count.
- Disabled Save buttons for already saved jobs.
- Persistent storage using a JSON file.
- Error handling for invalid and unknown job IDs.
- Responsive layout using CSS Grid and Flexbox.

### API Endpoints

- `GET /api/saved` retrieves all saved jobs.
- `POST /api/saved` saves a job using its ID, for example `{"jobId":"j2"}`.
- `DELETE /api/saved/:jobId` removes a job from the saved list.

### Running the application

Requires Node.js 20 or newer. No additional packages are required.

- Run `npm start` and open http://localhost:3000
- Run `npm test` to execute the automated tests.

All 11 tests passed, including 3 original tests and 8 new tests.
The new tests use temporary JSON files to avoid modifying existing
saved jobs.

### Design Decision

I chose to store only job IDs in saved.json because the complete
job details already exist in jobs.json. This avoids unnecessary
data duplication and ensures that any changes to the original
job details are reflected in the saved jobs section.

### Future Improvements

- Support individual saved job lists for different users.
- Improve handling of simultaneous file updates.
- Add sorting and filtering within the saved jobs section.

### AI Assistance

I used ChatGPT to help generate and explain the API routes,
frontend functionality, CSS and automated tests. I integrated
the changes into the starter project, retained the original
job listing and search logic, reviewed the implementation
and tested the API endpoints and user interface manually.
