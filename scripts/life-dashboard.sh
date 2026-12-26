#!/bin/bash
# Runs the finished Life Dashboard on this Mac (Docker), can open it by itself every day and remind in the evening.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${APP_PORT:-8090}"
URL="http://localhost:$PORT"
OPEN_AGENT="com.lifedashboard.open"
REMIND_AGENT="com.lifedashboard.remind"

usage() {
  cat <<EOF
Usage: scripts/life-dashboard.sh <command>
  start                   build and start the app, then open it
  stop                    stop the app (your data stays)
  autostart on [HH:MM]    open it at every login and every day at HH:MM (default 08:30)
  autostart off           stop opening it by itself
  remind on [HH:MM]       ask every day at HH:MM (default 21:00) whether to open it and fill in the day
  remind off              stop asking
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

plist_of() { echo "$HOME/Library/LaunchAgents/$1.plist"; }

# Runs a command every day at HH:MM (after a sleep, when the Mac wakes up).
install_agent() { # label, HH:MM, run at login (true/false), command...
  local label="$1" time="$2" at_login="$3" plist; shift 3
  [[ "$time" =~ ^([01][0-9]|2[0-3]):[0-5][0-9]$ ]] || { echo "Time must look like 08:30"; exit 1; }
  local hour=$((10#${time%%:*})) minute=$((10#${time##*:}))
  plist="$(plist_of "$label")"
  mkdir -p "$(dirname "$plist")"
  {
    cat <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$label</string>
  <key>ProgramArguments</key>
  <array>
EOF
    printf '    <string>%s</string>\n' "$@"
    cat <<EOF
  </array>
  <key>RunAtLoad</key><$at_login/>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>$hour</integer><key>Minute</key><integer>$minute</integer></dict>
</dict>
</plist>
EOF
  } >"$plist"
  launchctl bootout "gui/$(id -u)/$label" 2>/dev/null || true
  launchctl bootstrap "gui/$(id -u)" "$plist"
}

remove_agent() { # label
  launchctl bootout "gui/$(id -u)/$1" 2>/dev/null || true
  rm -f "$(plist_of "$1")"
}

autostart_on() {
  local time="${1:-08:30}"
  # The command is inline: macOS does not let login items read files in ~/Documents. The containers come
  # back with Docker by themselves (restart: unless-stopped), so opening Docker and the page is enough.
  install_agent "$OPEN_AGENT" "$time" true /bin/sh -c \
    "/usr/bin/open -ga Docker; i=0; until /usr/bin/curl -fs $URL/actuator/health; do i=\$((i+1)); [ \$i -lt 90 ] || exit 1; sleep 2; done; /usr/bin/open $URL"
  echo "Life Dashboard will open at login and every day at $time."
}

# A window rather than a notification: it needs no permission, stays until answered and can open the page.
remind_on() {
  local time="${1:-21:00}"
  install_agent "$REMIND_AGENT" "$time" false /usr/bin/osascript \
    -e 'set answer to button returned of (display dialog "Как мина денят? Отметни навиците и настроението си." with title "Life Dashboard" buttons {"Не сега", "Отвори"} default button 2 giving up after 3600)' \
    -e "if answer is \"Отвори\" then open location \"$URL\""
  echo "A reminder will appear every day at $time."
}

case "${1:-}" in
  start) start ;;
  stop) docker compose --project-directory "$ROOT" stop ;;
  autostart)
    case "${2:-}" in
      on) autostart_on "${3:-}" ;;
      off) remove_agent "$OPEN_AGENT"; echo "Life Dashboard will no longer open by itself." ;;
      *) usage ;;
    esac ;;
  remind)
    case "${2:-}" in
      on) remind_on "${3:-}" ;;
      off) remove_agent "$REMIND_AGENT"; echo "No more reminders." ;;
      *) usage ;;
    esac ;;
  *) usage ;;
esac
