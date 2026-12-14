#!/usr/bin/env bash
# Retry only explicit upstream rate limiting; preserve all other build failures.
set -euo pipefail
cd "$(dirname "$0")/../android"
log="$(mktemp)"
trap 'rm -f "$log"' EXIT
for attempt in 1 2 3; do
  if ./gradlew "$@" 2>&1 | tee "$log"; then
    exit 0
  fi
  if ! grep -Eq 'Received status code 429|HTTP[^[:alnum:]]+429|429 Too Many Requests' "$log"; then
    exit 1
  fi
  if [ "$attempt" -eq 3 ]; then
    echo "::error::Dependency rate limit persisted after bounded retries"
    exit 1
  fi
  delay=$((60 * attempt + RANDOM % 30))
  echo "::warning::Upstream dependency rate limit; retrying in ${delay}s"
  sleep "$delay"
done
exit 1
