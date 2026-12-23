#!/bin/bash
# Start the Explainer Dashboard (private) and the landing page (public, read-only).
#   ./start.sh                        dashboard on 8164, landing page on 8165
#   PORT=9000 PUBLIC_PORT=9001 ./start.sh
#   PUBLIC_HOST=0.0.0.0 ./start.sh    let other machines reach the landing page
#   PUBLIC=0 ./start.sh               dashboard only
#   DIR=/path/to/root ./start.sh      folder holding what/ and character/
#   NO_OPEN=1 ./start.sh              does not open a browser tab

cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8164}"
PUBLIC_PORT="${PUBLIC_PORT:-8165}"
PUBLIC_HOST="${PUBLIC_HOST:-127.0.0.1}"
URL="http://127.0.0.1:${PORT}/"

# start <name> <pid file> <log> <health url> <server arguments...>
start() {
  local name="$1" pid_file="$2" log="$3" check="$4"; shift 4
  if [ -f "$pid_file" ] && kill -0 "$(cat "$pid_file")" 2>/dev/null; then
    echo "$name is already running (PID $(cat "$pid_file"))"
    return 0
  fi
  nohup python3 dashboard_server.py ${DIR:+--dir "$DIR"} "$@" > "$log" 2>&1 &
  local pid=$!
  echo "$pid" > "$pid_file"
  for _ in $(seq 1 50); do
    kill -0 "$pid" 2>/dev/null || break
    if curl -fs "$check" >/dev/null 2>&1; then
      echo "$name running (PID $pid). Log: $log"
      return 0
    fi
    sleep 0.2
  done
  echo "$name did not start. Last lines of $log:"
  tail -n 8 "$log"
  kill "$pid" 2>/dev/null
  rm -f "$pid_file"
  return 1
}

start "Dashboard" .dashboard.pid dashboard.log "${URL}api/health" --port "$PORT" || exit 1
echo "  Dashboard:        $URL"
echo "  Choose explainers: ${URL}explainers/admin"

if [ "${PUBLIC:-1}" != "0" ]; then
  start "Landing page" .landing.pid landing.log "http://127.0.0.1:${PUBLIC_PORT}/api/landing" \
    --public --host "$PUBLIC_HOST" --port "$PUBLIC_PORT" || exit 1
  echo "  Landing page:     http://${PUBLIC_HOST}:${PUBLIC_PORT}/"
fi

echo "Stop both with ./stop.sh"
[ -z "$NO_OPEN" ] && { open "$URL" || xdg-open "$URL"; } >/dev/null 2>&1
exit 0
