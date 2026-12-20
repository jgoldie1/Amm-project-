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
