
#!/usr/bin/env bash

PROJECT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$PROJECT_DIR" || exit 1

if ! command -v node >/dev/null 2>&1; then
    zenity --error --text="Node.js is not installed. Please install Node.js 20 or newer."
    exit 1
fi

if curl -s http://localhost:3000/api/jobs >/dev/null; then
    xdg-open http://localhost:3000
    exit 0
fi

nohup npm start > "$PROJECT_DIR/job-board.log" 2>&1 < /dev/null &

for i in {1..20}; do
    if curl -s http://localhost:3000/api/jobs >/dev/null; then
        exit 0
    fi
    sleep 0.5
done

zenity --error --text="Job Board could not start. Check job-board.log for details."
