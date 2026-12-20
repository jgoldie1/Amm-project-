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
