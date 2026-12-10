# TRYAMM technology protection standard

Status: proposed engineering policy; not evidence of enforcement or legal ownership.

Scope: StreetVerse, HoloVerse, MiddleVerse, HoloGPT, QOCB, AppCare, education, commerce, LIVE, and shared infrastructure.

## Release requirements
- Inventory original source, third-party dependencies, asset licenses and contributor rights. Public Git history is not confidential; never commit secrets or private customer records.
- Use least-privilege identities, protected branches, reviewed changes, scoped deployment credentials and secret scanning. Revoke exposed credentials; deleting a file does not revoke a secret.
- Keep encryption keys in managed secret storage, separate from encrypted data. Require versioned keys, tested rotation and recovery before production use.
- Require server-side authorization, tenant isolation, rate limits and audit records for sensitive operations.
- Require authenticated checkpoints, bounded reads, trusted storage paths, single-writer enforcement or transactional concurrency control, and an external monotonic revision anchor for rollback detection.
- Super VQuantum release evidence must bind test results to the exact commit, include negative authorization, tamper, replay, concurrency and recovery cases, and distinguish unit tests from browser and production evidence.
- Require dependency inventory, license review, signed release provenance, backup restoration and rollback exercises. Do not publish automatically on missing or failed evidence.

## Current limitations
The encrypted construction prototype is single-writer only. Key rotation, distributed locking, external anti-rollback anchors, authenticated construction APIs and physical crash testing are not certified. This document does not enable those controls. Legal IP protection and third-party rights require separate review.
