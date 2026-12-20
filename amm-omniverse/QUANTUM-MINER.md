# TRYAMM Quantum Miner lab

Use Node 24 and the existing amm-omniverse dependencies. Run from amm-omniverse.

```sh
node --test tests/quantum-super-regression.test.mjs
node scripts/quantum-server.mjs
```

Open http://127.0.0.1:8787 on the same machine and press Run Super Regression. Stop with Ctrl+C. Do not expose this development server to a public network.

The worker runs the existing registry verifier in a temporary directory without staging or publishing assets. It checks each synthetic district's geometry, collision paths, shop stops and resumed progress. A successful run produces a linked local demo receipt. GET /health returns the last receipt and the session height. Restarting resets the session. Failed runs do not advance it.

The histogram is a classical simulation of 1,024 independent measurements after applying a Hadamard gate to a freshly initialized qubit. It is independent of the regression result. It provides no speedup or proof of quantum hardware. This is a useful-work demonstration with no distributed consensus, cryptocurrency mining, customer billing, rewards or third-party compute. It cannot certify a release or replace device testing.

## Quantum Repair Intelligence dashboard

The same local URL now displays runner state, verified district count, bounded retry history, diagnostic actions, and current versus historical receipts. The regression worker retains a structured report even on a nonzero exit, and permits **one clean isolated rerun only when every failure is a classified generation fault**. Each rerun regenerates the registry in a new temporary directory; no source files are edited. Geometry, NPC, navigation, save/reload and unknown faults remain blocked for engineering review. No provider-supplied raw errors appear on the dashboard.

Run the lightweight focused tests without installing additional dependencies:

```sh
node --test tests/quantum-repair-intelligence.test.mjs
```

These tests use controlled district/worker fixtures and a real loopback HTTP server. To certify the full preview locally, install the existing app dependencies and run the original Super Regression tests from the same directory. Neither a passing preview nor this dashboard grants production release authority. Physical device acceptance remains separate.

A failed or running regression invalidates current replay availability. Previous receipts remain historical, not evidence of a successful current run. The dashboard and receipts reset when the local service restarts. This does not initiate a cloud build, paid service or deployment.

## Review repair evidence with HoloGPT / Jarvis Local

1. Open the local Quantum Repair Intelligence dashboard on the computer running the miner.
2. Select **Download repair snapshot for Jarvis Local**. Transfer the JSON file to your phone using your chosen private file-sharing method.
3. Open HoloGPT → Jarvis Local → Quantum Repair evidence, and import the JSON file.
4. Type, dictate, or tap **Repair status**, **Failed districts**, **Retry history**, or **Release protection**. Use on-device speech when supported; text remains available.

The snapshot is bounded, schema-checked, redacted, and imported in memory only. It is not authenticated, live, or proof of a production deployment; its timestamp is reported with every answer. Importing a snapshot cannot initiate a regression, write files, merge, publish, spend money, access a remote server, or change permissions. Clear the snapshot to remove it from the current Jarvis panel. Do not publicly expose the loopback miner to make remote voice queries work.

Run the existing and new focused tests:

```sh
node --test tests/quantum-repair-intelligence.test.mjs tests/jarvis-repair-evidence.test.mjs
```

Actual iPhone microphone and full app integration acceptance remain separate.

### Founder Guardians — Jarvis / Ultron engineering mode

The existing loopback dashboard exports `TRYAMM-Founder-Evidence.json`. Import it
into Jarvis Local, then use the 15 new voice/text commands (either name prefix).
Native on-device voice availability is browser/device dependent; text and touch
buttons remain available. Ultron is an engineering command alias, not a new
privileged agent or custom voice model.

| Guardian | Commands |
| --- | --- |
| Budget | budget status; build budget; duplicate builds |
| Character | check bj; check jacobie; check lateasia |
| World | world status; world failures; world next district |
| Accessibility | accessibility status; one handed controls; iphone acceptance |
| Release | release status; release revision; release blockers |

The cast audit hashes each exact original GLB against the committed manifest and
checks rig/animation metadata. A match is not visual likeness, playback, collision
or playable-character acceptance. Missing assets are not replaced with fixtures.
Imported evidence is an unauthenticated, point-in-time observation, not live
telemetry. No command starts a build, modifies provider billing, deploys, or
grants privileges. The budget review uses a $50 monthly planning target and a
three-worker ceiling; it is not an enforced hosting cap.

Optionally set `TRYAMM_GUARDIAN_OBSERVATIONS` to a local JSON file (maximum 16 KiB)
when starting the loopback server. Values are manually supplied observations, not
provider data. Example shape:
```json
{"candidateSha":null,"productionSha":null,"budget":null,"checks":[]}
```
A budget observation uses integer `spentCents`, `estimatedBuildCents`, `workers`,
and boolean `duplicateBuild`. Each check uses `check`, a 40-character commit
`revision`, `outcome` (PASS or FAIL), and `kind` (physical-ios for joystick,
handedness, vehicleExit, orientation, saveResume, overlay; ci for ci; review for
security and rollback). Wrong-revision or missing checks do not count.
Unknown provider or acceptance observations stay unknown and the release remains held.

Local focused regression:
```sh
node --test tests/founder-guardians.test.mjs tests/jarvis-repair-evidence.test.mjs tests/quantum-repair-intelligence.test.mjs
```

### Quantum Autonomous Maintenance

The existing loopback dashboard is now **Founder Command Center**. It includes
a prioritized maintenance queue, the existing synthetic regression and evidence
receipt, with a single refresh action. Jarvis Local uses the same queue logic.
Voice/text commands: maintenance status; maintenance queue; next maintenance
task; maintenance readiness; maintenance release hold. Use either Jarvis or
Ultron as a prefix. Read-only refresh never starts a regression; the explicitly
started synthetic test still permits only the original one isolated retry.

The queue is deterministic and deduplicated. P0 = spending/release safety,
P1 = gameplay/accessibility/character repair, P2 = follow-up. Source
observations optionally include an ISO UTC timestamp, `observedAt`. Unknown,
future-dated and greater-than-24-hour-old observations do not clear blockers.
The latest verified synthetic receipt must also be within this window; an export
timestamp is not a new regression. Imported observations remain unauthenticated.
Even a fresh matching candidate and production revision with all reported
checks passing retains the independent release hold.

Run the evidence export without building or deploying:

```sh
node scripts/founder-maintenance-report.mjs acceptance-evidence
```

The existing Global Builder workflow exports the two JSON files into its existing
artifact, within the same existing browser job. It records the checkout revision
when `GITHUB_SHA` is present; it never treats a workflow checkout or a local report
as proof that CI or production acceptance has succeeded. Unmatched supplied
observations are discarded. No new scheduled workflow, runner, service,
credentials or automatic paid builds are added. Local CLI runs do not reach
GitHub or providers. Import `TRYAMM-Founder-Evidence.json` in Jarvis to see the
queue; `TRYAMM-Maintenance-Report.json` is the derived advisory report.

```sh
node --test tests/quantum-autonomous-maintenance.test.mjs tests/founder-guardians.test.mjs tests/jarvis-repair-evidence.test.mjs tests/quantum-repair-intelligence.test.mjs
```

### Quantum Self-Healing Engineering — first bounded repair

The Founder Command Center now includes a local **Run isolated repair rehearsal**
button, with a read-only JSON report. The first registered repair detects the
legacy Jarvis-only prefix in the existing navigation and repair command modules.
Both source file byte hashes are pinned to their original or approved repaired
versions. Unknown versions, links escaping the known source locations, or a
regression mismatch block the repair. An arbitrary submitted command, patch or
test script is never accepted. The fixed probe executes only in disposable
directories with stripped environment and Node filesystem permission checks;
this is not a general-purpose untrusted code sandbox.

The original baseline fails four Ultron alias checks. The proposed repair passes
all 12 fixed command contract checks while preserving the original destinations,
repair commands and refusal of arbitrary actions. The proposal and inverse
rollback are generated as review-only unified diffs, with exact before/after
SHA-256 hashes. Main checkout edits, merges, provider changes, and publishing
are never performed by the rehearsal. Already-repaired source receives a
verified no-change result rather than a duplicate patch. The dashboard caches
a verified result for the same source hashes, and prevents overlapping local
regression/rehearsal runs.

To run locally (no build, no network request or cloud action):

```sh
node scripts/quantum-self-healing.mjs
out="$(mktemp -d)"
node scripts/quantum-self-healing.mjs "$out"
```

The optional output directory must already exist outside the source checkout;
the report and any proposal/rollback patches are exclusive writes. Review the
exact pinned hashes and use `git apply --check` before any intentional manual
patch application. Generate a new recipe after legitimate source changes;
unrecognized versions are intentionally blocked rather than heuristically
edited. The existing CI evidence export now also includes
`TRYAMM-Self-Healing-Report.json` in the same artifact. No new workflow or runner
is introduced. Import its JSON into Jarvis Local and say **self healing status**,
**repair proposal**, or **rollback status** (either Jarvis or Ultron prefix).
Imported reports are unauthenticated; raw patch strings are discarded from the
voice interface and cannot execute.

Focused regression:
```sh
node --test tests/quantum-self-healing.test.mjs tests/quantum-autonomous-maintenance.test.mjs tests/founder-guardians.test.mjs tests/jarvis-repair-evidence.test.mjs tests/quantum-repair-intelligence.test.mjs
```

### Quantum Integration & Release Factory

The existing Founder Command Center now has the revision-specific release
dossier and three Jarvis/Ultron commands: **integration status**, **release
checklist**, **release factory hold**. The existing Global Builder evidence
artifact includes `TRYAMM-Release-Factory-Report.json`, without adding a job,
deployment, extra runner, or polling service. The loopback endpoint is
`GET /release-factory.json` (read only).

The portable input is `tryamm.release-factory-observation.v1` JSON. Save an
observation separately and import it into Jarvis Local. To view the exact same
observation on the existing local server, set
`TRYAMM_RELEASE_OBSERVATION` to its absolute path and
`TRYAMM_RELEASE_EXPECTED_SHA` to the candidate under review. When the current
CI job provides `GITHUB_SHA`, the report uses that revision for comparison.
No token or network access is needed. Do not treat a supplied observation as
authenticated GitHub telemetry.

A dossier records the selected candidate, ancestry observations for draft
PRs #939/#970, their historical workflow results, and the workflows queried
for the exact candidate SHA. The proposed checklist covers StreetVerse,
HoloGPT, OmniLIVE, backend and full-release regression. It requires all three
candidate workflow-query categories (pull request, push, workflow dispatch);
duplicate matching run names, stale observations (over 24 hours or future
dated), missing results, wrong-SHA results and pending/failed checks cannot
clear gates. Historical runs are never transferred to the new revision.

Separate acceptance requirements include the existing district-release gate,
physical iPhone issue #933, original character playback, actual LIVE host/viewer,
security review, exact deployed revision, rollback and budget review. Use
revision-bound independent review evidence; closing issue #933 alone does not
prove physical acceptance. Even an all-green imported dossier only qualifies
for independent human review. It cannot release, merge, spend or trigger
builds. Production and security release controls continue to apply.

Focused cross-product checks (offline; no model or LIVE provider calls):
```sh
node --test tests/quantum-release-factory.test.mjs tests/quantum-self-healing.test.mjs tests/quantum-autonomous-maintenance.test.mjs tests/founder-guardians.test.mjs tests/jarvis-repair-evidence.test.mjs tests/quantum-repair-intelligence.test.mjs tests/hologpt-request-budget.test.mjs tests/hologpt-objective-worker.test.mjs tests/hologpt-master-orchestrator.test.mjs tests/hologpt-workforce.test.mjs
node tests/holo-live-pk-integration-contract.mjs
```
This verifies offline contracts, not physical hardware, actual provider sessions,
complete CI, or production.

### Quantum Production Acceptance — original cast identity and playback

The original-three manifest is now the canonical hosted source for Jacobie and
LaTeasia in the recovered mobile playable loader. Both GET paths, byte sizes,
GLB headers and SHA-256 digests must match the pinned identity before decoding.
The old silent V5 substitution for LaTeasia and mutable raw-GitHub fallback for
Jacobie are removed. Explicit device-local selection remains separate and is
not presented as the pinned original unless its digest matches. The V5 model
is not deleted; it is not selected automatically. No asset bytes are changed.
Original LaTeasia orientation is preserved; physical visual alignment still
requires review. A corrupted response retains the actual integrity-failure
diagnostic instead of overwriting it with a generic missing-model message.

Two test reports are exported in the existing Global Builder acceptance job:

- `TRYAMM-Original-Cast-Motion.json`: exact GLB hash, actual skeleton, clip
  durations and finite pose changes in Three.js CPU sampling. Texture decoding
  is intentionally stubbed here.
- `TRYAMM-Original-Cast-Browser.json`: actual WebGL rendering in headless
  Chromium at a mobile viewport using the district BJ loader and the real
  recovered Jacobie/LaTeasia mobile runtime; embedded texture decoding, animated
  poses, visible pixels and corrupt-asset rejection. The fixture is only a test,
  not an application or deployment.

LaTeasia's raw original has nine joints and five diagnostic clips; the
district-only MonroeRig procedure produces a 24-joint approximation with its
own synthesized walk. They are different rig paths and neither establishes
physical likeness or full-body production readiness. Jacobie's twelve clips
include seven approximations. BJ's original shows missing POSITION min/max
metadata warnings, despite passing sampled animation and rendering. The
reports deliberately do **not** clear the full-game character playback,
physical iPhone, security, LIVE host/viewer, or production release gates.

Run locally from amm-omniverse (the three original manifest assets must be
present; missing or mismatched bytes fail closed):
```sh
node --test tests/streetverse-original-cast-motion.test.mjs tests/streetverse-skinned-original-3d-framing-contract.mjs
node scripts/original-cast-motion-audit.mjs acceptance-evidence
node tests/district-cast.mjs
node tests/original-cast-runtime-browser.mjs
```
An existing local Chromium executable may be supplied with
`CHROMIUM_EXECUTABLE_PATH`; otherwise use the existing Playwright installation.
No new workflow, scheduling, hosting or release authority.
