# TRYAMM / StreetVerse

TRYAMM is an immersive social, streaming, commerce, creator, logistics, learning, and world-simulation platform. The active architecture is built around **real authoritative services underneath and immersive presentation above them**.

## Supabase billing

Keep the organization’s total monthly invoice below $115. Check current and projected charges separately. Discuss either amount reaching $50 with James and escalate at $90, or sooner if usage is trending toward $115. Report missing billing data and new quota alerts. Keep Spend Cap enabled and obtain James’s explicit approval before increasing costs. For asset checks, request only the bytes needed and avoid repeated full downloads.

## Three-layer internal blockchain architecture

TRYAMM uses three intentionally separated hash-chain layers:

1. **Layer 1 — StreetVerse Experience Chain**  
   Browser/game hash-chained ledger for demo assets, missions, rewards, rentals, purchases, ride requests, and drone missions. It is an experience/economy layer and is not authoritative real-money settlement.

2. **Layer 2 — TRYAMM Platform Internal Chain**  
   Server-side `internal_chain_blocks` plus `anchor_internal_chain_event`. It provides authoritative backend event anchoring and evidence references for platform operations. Browser users cannot directly create these anchors. Real money, inventory, customs, shipment, payout, and settlement truth still comes from the authoritative provider/service ledgers that own those facts.

3. **Layer 3 — Kingdom of Yahisrale — Set Apart Chain**  
   Separate server-only faith/community attestation chain for Sabbath, New Moon, covenant, ministry service, education, legacy, community, and charity/service records. A Layer 3 record may cross-reference a Layer 2 platform block hash for evidence linkage while remaining separate from commerce and payment authority.

Layer 3 is a faith/community and legacy record system. It does **not** by itself establish civil status, nationality, governmental recognition, tax exemption, legal sovereignty, payment authority, or regulated permissions.

## Platform principle

**REAL AUTHORITY BELOW → IMMERSIVE EXPERIENCE ABOVE**

- Payments and settlement: provider/server authoritative.
- Inventory and logistics: warehouse/logistics systems authoritative.
- Customs/compliance: approved broker/provider and regulatory evidence authoritative.
- Internal chains: immutable-style evidence anchoring and provenance, not a substitute for the authority that owns the underlying real-world fact.
- StreetVerse/TRYAMM LIVE/PropertyVerse/Twin Earth/Holoverse: presentation, interaction, simulation, discovery, and collaboration layers.

See `amm-omniverse/docs/THREE_LAYER_INTERNAL_BLOCKCHAIN.md` for the canonical chain model.

## HoloGPT Quantum Skills (development pilot)

Seven original, portable guidance packages live in `skills/*/SKILL.md`: engineering, challenge, interface design, communication, precision, documentation and skill creation. The allowlisted catalog in `amm-omniverse/api/_lib/quantum-skill-catalog.js` supports explicit selection; it does not yet inject skills into the deployed HoloGPT router or grant action authority. Verify with `cd amm-omniverse && node --test tests/quantum-skill-catalog.test.mjs`. Preserve existing authorization, billing, release and privacy controls. Review and benchmark skills before live activation.
