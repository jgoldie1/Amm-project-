# Local post-quantum release evidence protection

This optional extension to the existing founder release factory uses Node.js
24.7+ ML-KEM-768 encapsulation, HKDF-SHA-256 and authenticated AES-256-GCM.
See NIST FIPS 203. It is not quantum hardware, a signature, sender
authentication, key management service, or a security certification.

The release observation is still untrusted advisory evidence; the factory
continues to report HOLD and never grants deployment/spending authority.
Keep the existing independent signed-evidence process. Keys must be generated
and stored outside the repository, with the private key restricted to its
owner. Verify the recipient public key independently before sealing.

From the amm-omniverse directory, with a trusted ML-KEM-768 public PEM:

    node scripts/seal-release-observation.mjs observation.json recipient-public.pem observation.pqe

The output file is created exclusively with owner-only permissions (on
POSIX). The tool does not overwrite an existing file or delete the input.
Protect or remove the original according to the owner's retention policy.

To read the envelope in the existing local founder release factory, set
TRYAMM_RELEASE_OBSERVATION to the encrypted file, TRYAMM_RELEASE_OBSERVATION_KEY_FILE
to the recipient's private PEM file, and TRYAMM_RELEASE_EXPECTED_SHA to the
exact 40-character source revision. Without the key-file setting the original
plaintext observation interface remains unchanged. Wrong keys, altered bytes,
wrong revisions, and invalid envelopes fail closed.

No changes to production TLS, database encryption, wallet keys or cloud
credentials are made by this local feature. No keys are created or uploaded by CI.

Test: node --test tests/quantum-pq-release-evidence.test.mjs
