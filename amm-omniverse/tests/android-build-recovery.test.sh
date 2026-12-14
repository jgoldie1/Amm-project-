#!/usr/bin/env bash
set -euo pipefail
root="$(mktemp -d)"
trap 'rm -rf "$root"' EXIT
mkdir -p "$root/scripts" "$root/android" "$root/bin"
cp "$(dirname "$0")/../scripts/android-build-with-retry.sh" "$root/scripts/"
cat > "$root/bin/sleep" <<'EOF'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$TEST_ROOT/delays"
EOF
cat > "$root/android/gradlew" <<'EOF'
#!/usr/bin/env bash
set -eu
count=0
if [ -f "$TEST_ROOT/count" ]; then count="$(cat "$TEST_ROOT/count")"; fi
count=$((count+1))
echo "$count" > "$TEST_ROOT/count"
printf '%s\n' "$*" >> "$TEST_ROOT/args"
case "$TEST_SCENARIO" in
 success) exit 0;;
 transient) if [ "$count" -eq 2 ]; then exit 0; fi;;
 persistent) ;;
 compile) echo 'Compilation failed: unresolved reference'; exit 1;;
 *) exit 2;;
esac
echo 'Received status code 429 from server: Too Many Requests'
exit 1
EOF
chmod +x "$root/bin/sleep" "$root/android/gradlew"
export TEST_ROOT="$root"
export PATH="$root/bin:$PATH"
run_case(){
 local scenario="$1" expected="$2" attempts="$3" retries="$4" status=0
 rm -f "$root/count" "$root/delays" "$root/args"
 TEST_SCENARIO="$scenario" bash "$root/scripts/android-build-with-retry.sh" assembleDebug bundleRelease || status=$?
 test "$status" -eq "$expected"
 test "$(cat "$root/count")" -eq "$attempts"
 test "$(grep -cx 'assembleDebug bundleRelease' "$root/args")" -eq "$attempts"
 local sleeps=0
 if [ -f "$root/delays" ]; then
   sleeps="$(wc -l < "$root/delays")"
   awk 'NR==1 && ($1<60 || $1>89){exit 1} NR==2 && ($1<120 || $1>149){exit 1}' "$root/delays"
 fi
 test "$sleeps" -eq "$retries"
 echo "PASS: $scenario"
}
run_case success 0 1 0
run_case transient 0 2 1
run_case persistent 1 3 2
run_case compile 1 1 0
