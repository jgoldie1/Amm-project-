#!/usr/bin/env bash
# Retry only recognized Maven Central rate limiting, preserving other failures.
set -euo pipefail
case "${1:-}" in assembleDebug|bundleRelease) ;; *) echo 'Unsupported Gradle task' >&2; exit 2;; esac
cd android
log="$(mktemp)"
trap 'rm -f "$log"' EXIT
for attempt in 1 2 3; do
  if ./gradlew "$1" --no-parallel --max-workers=2 >"$log" 2>&1; then
    cat "$log"
    exit 0
  else
    status=$?
  fi
  cat "$log"
  if ! grep -Eq 'repo\.maven\.apache\.org.*(429|Too Many Requests)' "$log" || [ "$attempt" -eq 3 ]; then
    exit "$status"
  fi
  delay=$((60 * attempt))
  echo "Maven Central rate limited; waiting ${delay}s before bounded retry."
  sleep "$delay"
done
