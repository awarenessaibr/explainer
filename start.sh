#!/bin/bash
# Start the Explainer Dashboard.
#   ./start.sh            uses port 8164
#   PORT=9000 ./start.sh  uses another port
#   NO_OPEN=1 ./start.sh  does not open a browser tab

cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8164}"
URL="http://127.0.0.1:${PORT}/"
PID_FILE=".dashboard.pid"

if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
  echo "Dashboard is already running (PID $(cat "$PID_FILE")) at $URL"
  [ -z "$NO_OPEN" ] && { open "$URL" || xdg-open "$URL"; } >/dev/null 2>&1
  exit 0
fi

echo "Starting Explainer Dashboard on port ${PORT}..."
nohup python3 dashboard_server.py --port "$PORT" > dashboard.log 2>&1 &
echo $! > "$PID_FILE"

# Wait until the server answers (up to ~5 s) instead of guessing with sleep.
for _ in $(seq 1 25); do
  if curl -fs "${URL}api/health" >/dev/null 2>&1; then
    echo "Running (PID $(cat "$PID_FILE")): $URL"
    echo "Choices are saved in dashboard_config.json. Log: dashboard.log. Stop with ./stop.sh"
    [ -z "$NO_OPEN" ] && { open "$URL" || xdg-open "$URL"; } >/dev/null 2>&1
    exit 0
  fi
  kill -0 "$(cat "$PID_FILE")" 2>/dev/null || break
  sleep 0.2
done

echo "The dashboard did not start. Last lines of dashboard.log:"
tail -n 8 dashboard.log
rm -f "$PID_FILE"
exit 1