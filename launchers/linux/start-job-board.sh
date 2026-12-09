
#!/usr/bin/env bash

PROJECT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$PROJECT_DIR" || exit 1

PORT=3000
URL="http://localhost:$PORT"
LOG_FILE="$PROJECT_DIR/job-board.log"

show_error() {
    if command -v zenity >/dev/null 2>&1; then
        zenity --error --text="$1"
    else
        echo "$1" >&2
    fi
}

# Check Node.js
if ! command -v node >/dev/null 2>&1; then
    show_error "Node.js 20 or newer is required."
    exit 1
fi

# Check whether this Job Board is already running
if curl -fsS "$URL/api/jobs" >/dev/null 2>&1; then
    xdg-open "$URL"
    exit 0
fi

# Start the server in the background
nohup node server.js > "$LOG_FILE" 2>&1 < /dev/null &

SERVER_PID=$!

# Wait for the server to become available
for i in {1..30}; do
    if curl -fsS "$URL/api/jobs" >/dev/null 2>&1; then
        xdg-open "$URL"
        exit 0
    fi

    if ! kill -0 "$SERVER_PID" 2>/dev/null; then
        show_error "Job Board failed to start. Check job-board.log."
        exit 1
    fi

    sleep 0.5
done

show_error "Job Board did not start within 15 seconds. Check job-board.log."
exit 1
