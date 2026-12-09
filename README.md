# Job Board – Saved Jobs Feature

A small job board application built for the InsiderOne work sample. Users can browse available internship opportunities, search jobs, save interesting jobs, view their saved jobs, and remove saved jobs.

The job listings and company names are fictional and are provided for demonstration purposes.

## Requirements

- Node.js 20 or newer
- Windows 10/11 or Linux
- No external npm packages or dependencies required

## Installation

Clone or download the project:

```bash
git clone https://github.com/vineethtime/job-board-saved-jobs.git
```

Navigate into the project directory:

```bash
cd job-board-saved-jobs
```

The application uses Node.js built-in modules and does not require `npm install`.

## Run the Application

### Option 1: Start Manually

Start the server:

```bash
npm start
```

Open the application in your browser:

http://localhost:3000

To stop a manually started server, press `Ctrl + C` in the terminal.

### Option 2: Linux Desktop Launcher

The project includes a Linux launcher that starts the server in the background and opens the application in the browser.

1. Open the project directory.
2. Navigate to `launchers/linux/`.
3. Make the launcher executable if necessary:

```bash
chmod +x launchers/linux/start-job-board.sh
```

4. Run the launcher:

```bash
./launchers/linux/start-job-board.sh
```

The `JobBoard.desktop` file can also be copied to the desktop to create a desktop shortcut. Mark the shortcut as trusted if your desktop environment requires it.

### Option 3: Windows Launcher

The project includes a Windows batch launcher.

1. Ensure Node.js 20 or newer is installed and available in PATH.
2. Navigate to `launchers/windows/`.
3. Double-click `start-job-board.bat`.

The launcher checks whether the application is already running. If it is, the existing application opens in the browser. Otherwise, it starts the server in the background and opens the application when ready.

The launcher writes runtime output to `job-board.log` and errors to `job-board-error.log`.

A desktop shortcut can be created by right-clicking the batch file and selecting **Show more options → Send to → Desktop (create shortcut)**.

## Features

- Browse available internship opportunities.
- Search jobs by title, company, or location.
- Save jobs using the Save button.
- View all saved jobs in a separate section.
- Remove jobs from the saved list.
- Prevent duplicate saved jobs.
- Preserve saved jobs after refreshing or restarting the server.
- Display appropriate errors for invalid requests and unknown job IDs.
- Cross-platform launchers for Windows and Linux.
- Run the server in the background through the desktop launchers.
- Track active browser tabs using a heartbeat mechanism.
- Automatically shut down the server when all application tabs have been closed and become inactive.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/jobs` | Retrieve all jobs |
| GET | `/api/jobs?q=keyword` | Search jobs |
| GET | `/api/saved` | Retrieve saved jobs |
| POST | `/api/saved` | Save a job |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

### Save a Job

Request body:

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

## Automatic Server Shutdown

The application uses a browser heartbeat mechanism to monitor active tabs.

- Each open application tab periodically sends a heartbeat to the server.
- When a tab closes, it notifies the server.
- If a tab closes without sending its notification, the heartbeat timeout detects its inactivity.
- The server shuts down automatically after all application tabs become inactive.

This allows the background server to stop when the application is no longer being used.

## Project Structure

```text
job-board-starter/
├── launchers/
│   ├── linux/
│   │   ├── JobBoard.desktop
│   │   └── start-job-board.sh
│   └── windows/
│       └── start-job-board.bat
├── lib/
│   ├── jobs.js
│   └── saved.js
├── public/
│   ├── index.html
│   └── app.js
├── test/
│   ├── jobs.test.js
│   ├── saved.test.js
│   └── api.test.js
├── jobs.json
├── saved.json
├── server.js
├── package.json
├── .gitignore
└── README.md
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