#!/bin/bash
# Stop the Explainer Dashboard.

cd "$(dirname "$0")" || exit 1
PID_FILE=".dashboard.pid"
stopped=0

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE")"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID" && stopped=1
  fi
  rm -f "$PID_FILE"
fi

# Also catch a dashboard that was started by hand, whatever port it uses.
if pkill -f "dashboard_server.py" 2>/dev/null; then stopped=1; fi

if [ "$stopped" = 1 ]; then
  echo "Dashboard stopped. Start it again with ./start.sh"
else
  echo "The dashboard was not running."
fi