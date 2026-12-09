# TRYAMM Defense Contract Cybersecurity Readiness

**Status: planning control only.** This document is not a System Security Plan (SSP), CMMC assessment, certification, legal opinion, authorization to operate, or evidence that TRYAMM currently meets a government contract requirement.

## Absolute handling rule

Do not place Federal Contract Information (FCI), Controlled Unclassified Information (CUI), classified information, controlled technical data, credentials, or contract attachments in ordinary TRYAMM services, public GitHub repositories/issues, HoloGPT or other public AI services, game assets, analytics, logs, screenshots, support tickets, or this readiness prototype.

If the information type or handling instruction is unclear, stop and obtain written direction from the contracting officer / government information owner. Classified information is outside this unclassified readiness process.

## Current CMMC program status (checked December 9, 2026)

On July 13, 2026, DoD announced suspension of CMMC Phase II implementation requirements that had been scheduled for November 10, 2026. DoD states Phase I self-assessment requirements remain in effect. This is not a suspension of the underlying duty to safeguard FCI / covered defense information or of applicable contract clauses. For each opportunity, verify the latest official DoD notice, the solicitation, incorporated clauses, required assessment and any written contracting-officer direction. Do not rely on the pre-suspension Phase II timeline.

Official status: https://dodcio.defense.gov/CMMC/About/ and https://business.defense.gov/Engage/News/Article/4542563/forging-the-arsenal-of-freedom-department-of-war-suspends-cmmc-phase-ii-require/

## Contract acceptance workflow

1. **Pre-award review:** obtain the complete solicitation, draft award, attachments, amendments, statement of work, clauses, deliverable/data-rights terms, security instructions and subcontract terms through an authorized channel.
2. **Classify data:** confirm whether information is public, FCI, CUI (including category and dissemination controls), export-controlled technical data, or classified. Do not classify from appearance alone.
3. **Clause matrix:** record the exact FAR/DFARS clauses, versions, deviations, reporting deadlines, assessment requirements, flow-downs, inspection rights, retention and data-disposition duties.
4. **Scope the system:** document every system, cloud service, endpoint, identity provider, repository, backup, support service, subcontractor and user that can touch covered information.
5. **Verify cloud eligibility:** confirm the precise contract-required cloud service, authorization level, service boundary, region, support access and written agency approval. When DFARS 252.204-7012 applies and an external cloud provider stores, processes or transmits covered defense information, the clause requires security requirements equivalent to the FedRAMP Moderate baseline and compliance with its incident reporting, malware, media preservation and forensic-access duties. Do not assume ordinary commercial SaaS or a generic certification is sufficient.
6. **Verify baseline:** determine the exact required CMMC level and assessment type from the actual solicitation/contract and current official rules. Confirm which NIST SP 800-171 revision and any class deviation apply. Do not silently substitute Rev. 3 for a contract that requires Rev. 2.
7. **Verify evidence:** SSP, assessment results, POA&M status, SPRS entries, CMMC UID and affirmation where applicable; access controls; training; incident response; logs; backups; vulnerability remediation; physical/personnel security; supplier flow-down.
8. **Authorize receipt:** contracts lead, security lead and system owner sign off on the exact contract, data type, environment, people, suppliers and start date. No written authorization means no receipt.
9. **Operate and monitor:** reassess changes, suppliers, system boundary, access, incidents, contract options, affirmation dates, retention and closeout obligations.
10. **Close out:** return, retain or destroy data only as the contract and government instructions permit; preserve required evidence and records.

## Core clause watchlist

Check actual contract text and current acquisition rules. Potentially relevant clauses include:

- FAR 52.204-21 — Basic Safeguarding of Covered Contractor Information Systems.
- DFARS 252.204-7012 — Safeguarding Covered Defense Information and Cyber Incident Reporting.
- DFARS 252.204-7019 and 252.204-7020 — NIST SP 800-171 assessment requirements / access to assessment information.
- DFARS 252.204-7021 and 252.204-7025 — CMMC status requirements / solicitation notice, when included.
- Additional clauses for cloud services, export control, technical data rights, privacy, supply chain, records, and subcontractor flow-down may apply.

This is a watchlist, not a determination that any clause applies to every TRYAMM opportunity.

## Required evidence register

Build a controlled register (outside this prototype) for:
- Contract / solicitation clause matrix and written interpretations.
- FCI/CUI inventory, CUI categories, data-flow diagrams and system boundary.
- SSP, control implementation evidence, assessment report, POA&M and closure proof.
- SPRS assessment / affirmation records and CMMC UID where applicable.
- Approved cloud service, service boundary and agency authorization evidence.
- Asset inventory, configuration baselines, MFA / access reviews and offboarding records.
- Security awareness, role training, personnel screening and physical access controls.
- Vulnerability scans, patch records, audit logs, backup and restore-test evidence.
- Incident response plan, contact tree, reporting procedure, tabletop results and evidence-preservation process. When DFARS 252.204-7012 applies, include the 72-hour reporting clock, DoD reporting channel / certificate prerequisites and at least 90-day preservation of affected system images and relevant monitoring / packet-capture data from report submission.
- Supplier inventory, flow-down clauses, supplier status and access approvals.
- Export-control / classified-work determinations, FOCI review and any facility/personnel clearance determinations.
- Data retention, return, destruction and contract closeout evidence.

## Required accountable roles

TRYAMM should formally appoint:
- Contracting / proposal owner.
- Security Officer / CMMC accountable official.
- System owner / IT administrator.
- Incident Response Lead.
- Supplier / subcontract manager.
- Privacy / export-control / legal reviewers as needed.
- Executive affirming official where the applicable program requires one.

One person may hold multiple roles only if the contract, independence and segregation-of-duties requirements permit it. Do not list an individual as an assessor or certified professional unless their current credential is verified.

## Important boundaries

- CMMC is not a facility clearance and does not authorize classified work.
- CMMC status, NIST assessment, FedRAMP authorization, ITAR registration and SAM registration are different things.
- Do not claim certification, clearance, compliance or authorization based on a checklist.
- CUI must not flow into general-purpose AI, public repositories, consumer collaboration or unapproved hosting.
- Incident response must preserve evidence and follow the exact contract and agency reporting instructions; validate any reporting clock and destination against the incorporated clause.
- Do not promise a contract award, eligibility, or payment.

## Authoritative references

- NIST SP 800-171 Rev. 3: https://csrc.nist.gov/pubs/sp/800/171/r3/final
- DFARS Part 204 / CMMC: https://www.acquisition.gov/dfars/part-204-administrative-and-information-matters
- DFARS Part 252 clauses: https://www.acquisition.gov/dfars/part-252-solicitation-provisions-and-contract-clauses
- DoD CMMC Program Office: https://dodcio.defense.gov/CMMC/
- CUI Registry: https://www.archives.gov/cui

**Next production prerequisite:** a separately authorized, isolated contractor information system with enforceable access controls, logging, evidence retention, approved cloud services, tested incident response and an independently validated assessment. The current TRYAMM readiness UI is not that system.
