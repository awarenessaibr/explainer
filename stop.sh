#!/bin/bash
# Stop the Explainer Dashboard and the landing page.

cd "$(dirname "$0")" || exit 1
stopped=0

for pid_file in .dashboard.pid .landing.pid; do
  [ -f "$pid_file" ] || continue
  PID="$(cat "$pid_file")"
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID" && stopped=1
  fi
  rm -f "$pid_file"
done

# Also catch a server that was started by hand, whatever port it uses.
if pkill -f "dashboard_server.py" 2>/dev/null; then stopped=1; fi

if [ "$stopped" = 1 ]; then
  echo "Stopped. Start again with ./start.sh"
else
  echo "Nothing was running."
fi
