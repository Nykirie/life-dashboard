#!/bin/bash
# Runs the finished Life Dashboard on this Mac (Docker) and can open it by itself every day.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${APP_PORT:-8090}"
URL="http://localhost:$PORT"
LABEL="com.lifedashboard.open"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

usage() {
  cat <<EOF
Usage: scripts/life-dashboard.sh <command>
  start                   build and start the app, then open it
  stop                    stop the app (your data stays)
  autostart on [HH:MM]    open it at every login and every day at HH:MM (default 08:30)
  autostart off           stop opening it by itself
EOF
  exit 1
}

wait_until() { # seconds, command...
  local deadline=$((SECONDS + $1)); shift
  until "$@" >/dev/null 2>&1; do
    [ "$SECONDS" -lt "$deadline" ] || return 1
    sleep 2
  done
}

start() {
  if ! docker info >/dev/null 2>&1; then
    echo "Starting Docker..."
    open -ga Docker
    wait_until 120 docker info || { echo "Docker did not start. Open Docker Desktop and try again."; exit 1; }
  fi
  docker compose --project-directory "$ROOT" up -d --build app
  echo "Waiting for the app..."
  wait_until 120 curl -fs "$URL/actuator/health" || {
    echo "The app did not start. See: docker compose logs app"; exit 1; }
  echo "Life Dashboard is running at $URL"
  open "$URL"
}

autostart_on() {
  local time="${1:-08:30}"
  [[ "$time" =~ ^([01][0-9]|2[0-3]):[0-5][0-9]$ ]] || { echo "Time must look like 08:30"; exit 1; }
  local hour=$((10#${time%%:*})) minute=$((10#${time##*:}))
  mkdir -p "$(dirname "$PLIST")"
  # The command is inline: macOS does not let login items read files in ~/Documents. The containers come
  # back with Docker by themselves (restart: unless-stopped), so opening Docker and the page is enough.
  cat >"$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/sh</string>
    <string>-c</string>
    <string>/usr/bin/open -ga Docker; i=0; until /usr/bin/curl -fs $URL/actuator/health; do i=\$((i+1)); [ \$i -lt 90 ] || exit 1; sleep 2; done; /usr/bin/open $URL</string>
  </array>
  <key>RunAtLoad</key><true/>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>$hour</integer><key>Minute</key><integer>$minute</integer></dict>
</dict>
</plist>
EOF
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
  echo "Life Dashboard will open at login and every day at $time."
}

autostart_off() {
  launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
  rm -f "$PLIST"
  echo "Life Dashboard will no longer open by itself."
}

case "${1:-}" in
  start) start ;;
  stop) docker compose --project-directory "$ROOT" stop ;;
  autostart)
    case "${2:-}" in
      on) autostart_on "${3:-}" ;;
      off) autostart_off ;;
      *) usage ;;
    esac ;;
  *) usage ;;
esac
