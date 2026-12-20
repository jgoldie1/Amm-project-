# TRYAMM Quantum Miner lab

Use Node 24 and the existing amm-omniverse dependencies. Run from amm-omniverse.

```sh
node --test tests/quantum-super-regression.test.mjs
node scripts/quantum-server.mjs
```

Open http://127.0.0.1:8787 on the same machine and press Run Super Regression. Stop with Ctrl+C. Do not expose this development server to a public network.

The worker runs the existing registry verifier in a temporary directory without staging or publishing assets. It checks each synthetic district's geometry, collision paths, shop stops and resumed progress. A successful run produces a linked local demo receipt. GET /health returns the last receipt and the session height. Restarting resets the session. Failed runs do not advance it.

The histogram is a classical simulation of 1,024 independent measurements after applying a Hadamard gate to a freshly initialized qubit. It is independent of the regression result. It provides no speedup or proof of quantum hardware. This is a useful-work demonstration with no distributed consensus, cryptocurrency mining, customer billing, rewards or third-party compute. It cannot certify a release or replace device testing.
