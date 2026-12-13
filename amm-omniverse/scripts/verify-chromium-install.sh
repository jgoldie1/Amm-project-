#!/usr/bin/env bash
# Use the exact installed Playwright package. Verify launch before avoiding apt.
set -euo pipefail
test -x node_modules/.bin/playwright
./node_modules/.bin/playwright install chromium
launch_check() {
  node --input-type=module -e 'import {chromium} from "@playwright/test"; const browser=await chromium.launch({headless:true}); try { const page=await browser.newPage(); await page.setContent("<title>Chromium ready</title>"); if(await page.title()!=="Chromium ready") throw Error("Browser launch check failed"); } finally {await browser.close()}'
}
if launch_check; then
  echo "Chromium launch verified with existing runner dependencies."
  exit 0
fi
# Only on the disposable hosted Ubuntu runner, temporarily exclude the unrelated
# dedicated Microsoft repository that returned HTTP 403. Never disable apt
# signature verification or change the Ubuntu sources. Restore on every exit.
if [[ "${GITHUB_ACTIONS:-}" != true || "${RUNNER_ENVIRONMENT:-}" != github-hosted || "${RUNNER_OS:-}" != Linux ]]; then
  echo "Browser dependencies need repair; refusing to modify a non-hosted runner." >&2
  exit 1
fi
backup="$(mktemp -d)"
restore() {
  local file
  for file in "$backup"/*; do
    [[ -f "$file" ]] || continue
    sudo mv -- "$file" "/etc/apt/sources.list.d/$(basename "$file")"
  done
  rmdir "$backup"
}
trap restore EXIT
for source in /etc/apt/sources.list.d/microsoft-prod.list /etc/apt/sources.list.d/microsoft-prod.sources; do
  [[ -f "$source" && ! -L "$source" ]] || continue
  # Require every URL in this dedicated file to be the observed Ubuntu 24.04 endpoint.
  if python3 - "$source" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
urls = re.findall(r'https?://[^\s\]\)]+', '\n'.join(x.split('#',1)[0] for x in p.read_text().splitlines()))
sys.exit(0 if urls and all(u.rstrip('/') == 'https://packages.microsoft.com/ubuntu/24.04/prod' for u in urls) else 1)
PY
  then
    echo "Temporarily excluding unrelated Microsoft Ubuntu package source: $(basename "$source")"
    sudo mv -- "$source" "$backup/"
  fi
done
./node_modules/.bin/playwright install-deps chromium
launch_check
echo "Chromium launch verified after signed dependency installation."
