# Job Board – Saved Jobs Feature

A small job board application built for the InsiderOne work sample. Users can browse available internship opportunities, search jobs, save interesting jobs, view their saved jobs, and remove saved jobs.

The job listings and company names are fictional and are provided for demonstration purposes.

## Requirements

- Node.js 20 or newer
- No external packages or dependencies required

## Run the Application

Clone or download the project and open its directory in the terminal.

Start the server:

```bash
npm start
```

Open the application at:

http://localhost:3000

Run the test suite:

```bash
npm test
```

The application uses Node.js built-in modules and does not require `npm install`.

## Features

- Browse available internship opportunities.
- Search jobs by title, company, or location.
- Save jobs using the Save button.
- View all saved jobs in a separate section.
- Remove jobs from the saved list.
- Prevent duplicate saved jobs.
- Preserve saved jobs after refreshing or restarting the server.
- Display appropriate errors for invalid requests and unknown job IDs.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Retrieve all jobs |
| GET | `/api/jobs?q=keyword` | Search jobs |
| GET | `/api/saved` | Retrieve saved jobs |
| POST | `/api/saved` | Save a job |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

### Save a Job

Request:

```json
{
  "jobId": "j1"
}
```

Example:

```bash
curl -X POST http://localhost:3000/api/saved \
  -H "Content-Type: application/json" \
  -d '{"jobId":"j1"}'
```

## Data Persistence

Saved job IDs are stored in `saved.json` in the project root directory.

The application reads this file when retrieving saved jobs and updates it when jobs are added or removed. This allows saved jobs to persist across server restarts.

## Project Structure

```text
job-board-starter/
├── jobs.json
├── saved.json
├── server.js
├── package.json
├── lib/
│   ├── jobs.js
│   └── saved.js
├── public/
│   ├── index.html
│   └── app.js
└── test/
    ├── jobs.test.js
    ├── saved.test.js
    └── api.test.js
```

## Testing

Tests use Node.js's built-in test runner (`node:test`) and assertion module (`node:assert`).

The test suite covers:

- Job loading and searching.
- Saving and retrieving jobs.
- Duplicate prevention.
- Unknown job handling.
- Removing saved jobs.
- Persistence of saved jobs.
- API success and error responses.
- Invalid JSON and invalid request data.

Run all tests using:

```bash
npm test
```

**Current test result:** 20 tests passing.

## AI Assistance Disclosure

ChatGPT was used as an assistance tool during development to help with implementation ideas, code development, and test creation. The resulting code was reviewed, run, and tested as part of the development process.
