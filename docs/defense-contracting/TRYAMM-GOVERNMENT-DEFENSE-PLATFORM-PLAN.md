# TRYAMM Government, Defense and Special Contracts Platform

**Product direction:** one contract lifecycle platform connecting opportunity discovery, eligibility review, cybersecurity gating, proposal development, staffing, delivery evidence, acceptance, invoicing and cash-flow oversight.

**Current state:** this is a product architecture and planning document. The contracting workspace and contract-to-cash panel in this branch are browser-local prototypes. No government portal, award, certification, payment or protected-data environment is connected.

## 1. Product advantage

TRYAMM should not position itself as another bid-search directory. Its potential differentiator is the connection between procurement and actual execution:

- Government / defense opportunity intake and source traceability.
- Business capability and eligibility profile.
- Contract-specific security and information-handling gate.
- Proposal and compliance-matrix preparation.
- Recruiting, interviewing, onboarding and role-based training through the existing HR / Workforce Academy work.
- Dispatch, freight economics, driver pay/accessorial review and logistics execution through StreetVerse and the Logistics Profit Center.
- Evidence of milestones, delivery, quality and acceptance.
- Invoice readiness, receivables, payment milestones and contract profitability.
- Audit history across approvals and changes.

This can create a connected supplier operations system for TRYAMM and participating small businesses. It is a product thesis, not a claim that TRYAMM is first in the market or has government endorsement.

## 2. Shared platform architecture

### A. Opportunity intelligence
- Ingest official opportunities only from authorized portals / licensed feeds.
- Preserve source URL, solicitation identifier, publication time, amendment version and retrieval time.
- Filter by NAICS, geography, set-aside, buyer, capability, delivery window, contract type and security requirement.
- Distinguish procurement opportunities from grants, cooperative agreements, loans and commercial requests.
- Score fit transparently: capability, eligibility, past performance, deadline, cash requirement, delivery risk and security burden.
- Human-approved bid/no-bid decision. Never auto-assert eligibility.

### B. Business identity and eligibility
- Legal entity identity, active SAM.gov status, UEI, CAGE, NAICS and representations.
- Ownership/control and size-standard evidence only where needed for a specific certification or set-aside.
- Track certification applications and renewal dates without representing pending applications as approved.
- Capability statement, insurance, licenses, bonding, financial capacity, past performance and references.
- Prime, subcontractor, teaming partner and supplier roles.

### C. Defense cybersecurity acceptance gate

**Current CMMC program note (December 9, 2026):** DoD announced suspension of Phase II implementation requirements on July 13, 2026; Phase I self-assessment requirements remain. TRYAMM must not use the old November 10, 2026 Phase II start date as an active requirement. The exact solicitation, incorporated clauses and latest official DoD guidance control. This pause does not remove underlying safeguarding duties or contract-specific clauses.
- Review the exact solicitation, contract clauses, attachments, amendments and flow-downs.
- Identify FCI, CUI, export-controlled technical data, classified information and other controlled categories.
- Confirm the actual CMMC level / assessment type and applicable NIST SP 800-171 revision.
- Map DFARS / FAR clauses, incident reporting, assessment access, cloud requirements, supplier obligations and data rights.
- Verify the actual system boundary, cloud service authorization, SSP, assessment evidence, POA&M disposition, SPRS records and affirmation where required. If DFARS 252.204-7012 applies to external cloud storage/processing/transmission, verify FedRAMP Moderate-equivalent protections; build the 72-hour DoD incident report and 90-day evidence preservation requirements into the incident workflow.
- Classified work must be handled through the separate facility/personnel security process and authorized systems; CMMC is not a clearance.
- Unknown information classification or unclear handling instructions means HOLD and written clarification from the contracting officer / information owner.

**No protected information may enter the ordinary TRYAMM application, public GitHub, HoloGPT, StreetVerse assets, consumer cloud, media uploads, analytics, support tickets or this planning prototype.** A checklist is not an enforcement boundary. A separately approved environment and server-side controls must exist before FCI/CUI intake is enabled.

### D. Proposal and bid operations
- Build a solicitation compliance matrix from the official notice and amendments.
- Map every requirement to an owner, response section, attachment, evidence and reviewer.
- Draft technical, management, staffing, quality, schedule, risk, past-performance and pricing sections.
- Use only verified capabilities, references, staff credentials, certifications and cost inputs.
- Maintain version control, red-team review, legal / contracts approval and a submission checklist.
- Require authorized human approval and preserve the official submission receipt. No autonomous bid submission.

### E. Workforce and delivery operations
Reuse existing TRYAMM capabilities where they are suitable:
- HR recruiting, structured interviews, onboarding and accommodations.
- Role-based laptop / Microsoft 365 / Copilot provisioning guidance.
- Workforce Academy and documented training completion.
- Logistics load planning, route / cost analysis, dispatch, delivery evidence and detention/accessorial claim workflow.
- Project staffing, task assignment, equipment, supplier and subcontractor management.
- Quality inspection, corrective action, customer acceptance and milestone sign-off.

Government work may impose different labor, wage, timekeeping, records and subcontract requirements. Configure each contract's requirements; do not assume commercial defaults apply.

### F. Contract-to-cash and accounting
- Contract / purchase order and approved change orders.
- Funding ceiling, obligated amount and remaining balance tracked separately.
- CLIN / line-item, milestone, deliverable, acceptance and invoice mapping.
- Direct and indirect costs, labor/time records, materials, subcontractors, travel and allowable / unallowable cost review where applicable.
- Invoice preparation and submission workflow according to the actual contract and agency system.
- Receivable aging, disputed invoices, retainage, due dates and cash forecast.
- Contract-level gross margin / contribution and variance analysis.
- Segregation of duties: proposal approval, work acceptance, invoice approval and payment release.
- No bank transfers, payroll disbursements or government payment claims without authorized integrations and approvals.

## 3. Revenue model for TRYAMM

Potential lawful revenue streams, depending on contract scope and award:
1. Prime contractor delivery revenue.
2. Subcontractor work-package revenue.
3. Commercial and government logistics / transportation services.
4. Software, IT and cybersecurity services within verified capability and required authorizations.
5. Workforce training and onboarding services.
6. Equipment, supplies and facilities support through qualified suppliers.
7. Commercial supplier enablement subscriptions or approved transaction / platform fees, clearly disclosed and never deducted from employee wages unlawfully.

Contract revenue is not profit. Every bid must include labor, materials, subcontractor costs, insurance, compliance, travel, equipment, overhead, taxes, financing / working capital and risk contingency. Payment occurs only under the awarded contract's invoicing, acceptance and payment terms.

## 4. Required integrations (future, gated)

| Integration | Purpose | Activation requirement |
|---|---|---|
| SAM.gov | Entity registration and opportunity records | Authorized API access, current API terms, verified entity |
| DLA DIBBS | DLA procurement opportunities | Portal / feed authorization and source traceability |
| PIEE / WAWF | DoD invoicing and receiving reports | Contract requires it, account roles and training verified |
| SPRS / CMMC | Assessment and affirmation evidence | Authorized official access; never store passwords in TRYAMM |
| Accounting | General ledger, job costing and receivables | Selected provider, least-privilege OAuth and reconciliation |
| Payroll | Employee payroll and tax records | Selected compliant provider, consent and secure data handling |
| Identity / endpoint | MFA, device management, audit | Approved tenant and policy configuration |
| CUI cloud environment | Protected information processing | Contract-required authorization, boundary, assessment and written approval |

Never scrape restricted portals or automate a user account in violation of portal terms. Keep credentials in an approved secret manager, not source code or local browser storage.

## 5. Critical items still missing

1. Complete API, form, storage, background-job and AI egress inventory; current Issue #861 is the tracking item.
2. Server-side deny-by-default policy and negative tests for every ingress path.
3. Approved isolated FCI/CUI system boundary and authorized cloud environment.
4. Formal SSP, asset inventory, data-flow diagrams, assessment evidence and remediation program.
5. Incident response, reporting, evidence preservation and tested tabletop exercises.
6. Supplier risk program, contract clause flow-down and periodic access review.
7. Contract accounting and cost principles appropriate to the actual contract type.
8. Written delegation of authority, separation of duties, records retention and closeout.
9. Official data-source integrations with licensing, provenance, freshness and amendment tracking.
10. Independent cybersecurity, contracts, export-control, privacy and accounting review as applicable.
11. Business continuity, disaster recovery, backup restore tests and vendor exit plan.
12. Working-capital plan for payroll, materials and subcontractor expenses before customer payment.

## 6. Phased release gates

### Phase 1 — public-data-only commercial / government readiness
- Use public solicitation information and non-sensitive business profile data.
- Verify SAM.gov registration, UEI/CAGE and NAICS directly through official sources.
- Build capability statement, cost model, proposal checklist and partner network.
- Target low-security-scope subcontract work and commercial logistics / workforce / software services where qualified.
- Do not accept FCI/CUI or classified information.

### Phase 2 — execution and financial controls
- Connect approved accounting and payroll providers.
- Add role-based approvals, timekeeping, purchase orders, job costing, invoice and receivables reconciliation.
- Add customer acceptance and auditable delivery evidence.
- Run end-to-end tests with synthetic, non-sensitive data.

### Phase 3 — defense protected-information readiness
- Complete system boundary and clause determination for a specific opportunity.
- Build and assess the dedicated environment.
- Obtain the required CMMC status / assessment, cloud authorization and official affirmations where applicable.
- Verify suppliers and flow-downs.
- Independent assessor / counsel / contracting review.
- Only then allow narrowly scoped protected-data processing for the approved contract.

### Phase 4 — controlled scaling
- Expand official source integrations and supplier onboarding.
- Add portfolio-level performance, cash-flow and contract risk analytics.
- Reuse validated playbooks across agencies and prime contractors.
- Keep contract-specific security boundaries and access reviews separate.

## 7. Release principles

- Public data only by default; unknown classification is not public by assumption.
- No compliance or certification claims without current evidence and authorized verification.
- No fabricated past performance, clearances, staff qualifications or eligibility.
- No autonomous submission, certification attestation, pricing commitment or invoice approval.
- No protected-data handling in ordinary app modules.
- Every official opportunity, amendment, approval and invoice event needs source and timestamp traceability.
- Human authority remains accountable for legal, security, financial and contract commitments.

## Official references
- SAM.gov: https://sam.gov/
- DoD Office of Small Business Programs: https://business.defense.gov/
- DLA DIBBS: https://www.dibbs.bsm.dla.mil/
- PIEE: https://piee.eb.mil/
- DoD CMMC: https://dodcio.defense.gov/CMMC/
- NIST SP 800-171: https://csrc.nist.gov/pubs/sp/800/171/r3/final
- Acquisition.gov DFARS: https://www.acquisition.gov/dfars
- APEX Accelerators: https://www.apexaccelerators.us/
