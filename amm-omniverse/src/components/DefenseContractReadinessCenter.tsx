import { useMemo, useState } from 'react'

type InfoType = 'unknown' | 'public' | 'fci' | 'cui' | 'classified'
type GateItem = { id: string; label: string; detail: string; required: boolean }

const items: GateItem[] = [
  { id: 'contract', label: 'Contract and solicitation reviewed by an authorized contracts lead', detail: 'Identify the agency, prime/subcontract role, statement of work, attachments, amendments, deliverables, acceptance criteria and all incorporated clauses.', required: true },
  { id: 'clauses', label: 'Applicable FAR / DFARS clauses and versions recorded', detail: 'Check FAR 52.204-21 and DFARS 252.204-7012, -7019, -7020, -7021 and -7025 where included/applicable. Confirm exact text, dates, deviations and flow-down language with the contracting officer or counsel.', required: true },
  { id: 'classification', label: 'Information owner confirmed FCI / CUI category and markings', detail: 'Do not infer CUI from a filename or assume an unmarked file is public. Ask the contracting officer / information owner to resolve ambiguous markings and handling instructions.', required: true },
  { id: 'scope', label: 'System boundary and data-flow diagram approved', detail: 'List every endpoint, identity provider, cloud service, repository, backup, support tool, AI service, subcontractor and person that could process, store or transmit the information.', required: true },
  { id: 'cloud', label: 'Cloud and external service authorization verified', detail: 'Verify the exact contract-required cloud authorization, service offering, region, tenant, shared-responsibility controls and written approval. When DFARS 252.204-7012 applies and an external cloud provider stores, processes or transmits covered defense information, verify the provider meets security requirements equivalent to the FedRAMP Moderate baseline and the clause's incident-reporting, malware, media-preservation and forensic-access duties. Do not assume ordinary commercial SaaS or a general cloud certification is sufficient.', required: true },
  { id: 'baseline', label: 'Required security baseline and CMMC status confirmed for this system', detail: 'Use the level and assessment type stated in the actual solicitation / contract and current official rules. DoD announced a suspension of Phase II implementation on July 13, 2026; Phase I self-assessment requirements remain in effect. Do not infer a Level 2 certification requirement from the old schedule, and do not infer that a contract clause is waived. Do not substitute NIST SP 800-171 Rev. 3 for a contract that still specifies Rev. 2 or an applicable deviation.', required: true },
  { id: 'ssp', label: 'System Security Plan and assessment evidence current', detail: 'Document implementation, inherited controls, scope, responsible owners, assessment results, exceptions and approved POA&M items. Never mark a control met without evidence.', required: true },
  { id: 'sprs', label: 'Required SPRS score, CMMC UID and affirmation verified', detail: 'Confirm the applicable current status and annual affirmation in the official system when required by the contract. Record verification date and responsible official; do not store credentials here.', required: true },
  { id: 'access', label: 'Identity, MFA, least privilege and personnel controls tested', detail: 'Unique accounts, approved roles, MFA, privileged access controls, timely offboarding, need-to-know, personnel screening where required and security training.', required: true },
  { id: 'protect', label: 'Encryption, endpoints, configuration and vulnerability controls tested', detail: 'Approved cryptography, managed devices, secure configurations, patching, malware protection, vulnerability remediation and protected administrative access.', required: true },
  { id: 'audit', label: 'Audit logging, monitoring, backup and recovery tested', detail: 'Centralized protected logs, time synchronization, alert triage, backup protection, restore testing, retention and evidence preservation.', required: true },
  { id: 'incident', label: 'Incident response and contractual reporting workflow rehearsed', detail: 'Know the exact reporting channel, clock, evidence preservation and customer notification requirements. When DFARS 252.204-7012 applies, rapidly report to DoD within 72 hours of discovery, preserve affected system images and relevant monitoring / packet-capture data for at least 90 days from report submission, and verify DoD-approved medium-assurance certificate requirements for reporting. Follow the clause and current instructions.', required: true },
  { id: 'flowdown', label: 'Subcontractor / supplier flow-down and access approved', detail: 'Identify every supplier that touches covered information, flow down required clauses, verify their required status and prohibit onward sharing without authorization.', required: true },
  { id: 'export', label: 'Export-control, classified-work and facility-security boundaries reviewed', detail: 'Determine whether ITAR / EAR, classified information, a facility clearance, personnel clearance or National Industrial Security Program obligations apply. CMMC is not a clearance and does not authorize classified handling.', required: true },
  { id: 'foci', label: 'Ownership, control, foreign access and supply-chain risks reviewed', detail: 'Escalate foreign ownership, control or influence, foreign-person access, offshore support, remote administration, components and critical suppliers for contract-specific review.', required: true },
  { id: 'approve', label: 'Written authorization to receive / process protected information signed', detail: 'Contracts, security and system owners approve the specific contract, system boundary, data type, users, vendors and start date. Keep the authorization outside this prototype until secure records storage is approved.', required: true },
]

const clauseRefs = [
  ['FAR 52.204-21', 'Basic safeguarding of covered contractor information systems'],
  ['DFARS 252.204-7012', 'Safeguarding covered defense information and cyber incident reporting'],
  ['DFARS 252.204-7019 / -7020', 'NIST SP 800-171 assessment requirements and access to assessment information'],
  ['DFARS 252.204-7021 / -7025', 'CMMC status requirements and solicitation notice, when included'],
]

export default function DefenseContractReadinessCenter({ onClose }: { onClose: () => void }) {
  const [infoType, setInfoType] = useState<InfoType>('unknown')
  const [requiredLevel, setRequiredLevel] = useState('not-confirmed')
  const [assessmentType, setAssessmentType] = useState('not-confirmed')
  const [checks, setChecks] = useState<Record<string, boolean>>({})
  const [reviewer, setReviewer] = useState('')
  const [contractRef, setContractRef] = useState('')
  const complete = useMemo(() => items.filter(item => checks[item.id]).length, [checks])
  const allRequired = items.every(item => checks[item.id])
  const protectedInfo = infoType === 'fci' || infoType === 'cui' || infoType === 'classified' || infoType === 'unknown'
  const levelConfirmed = requiredLevel !== 'not-confirmed' && assessmentType !== 'not-confirmed'
  const canReceive = !protectedInfo || (allRequired && levelConfirmed && reviewer.trim().length > 2 && contractRef.trim().length > 2)
  const status = infoType === 'classified'
    ? 'STOP — classified information is outside this unclassified contractor readiness workflow.'
    : canReceive
      ? 'CHECKLIST COMPLETE — this prototype still does not authorize receipt. Obtain formal written approval through the contract security process.'
      : 'HOLD — do not receive, upload, store, process, or transmit FCI / CUI until every applicable gate is verified and formally approved.'
  const setCheck = (id: string, value: boolean) => setChecks(current => ({ ...current, [id]: value }))

  return <section role="dialog" aria-modal="true" aria-label="TRYAMM defense contract cybersecurity readiness" style={{ position: 'fixed', inset: 0, zIndex: 2147483555, overflow: 'auto', background: '#07121c', color: '#f5f8fc', padding: 'clamp(12px,3vw,30px)' }}>
    <main style={{ maxWidth: 980, margin: '0 auto', display: 'grid', gap: 16 }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div><div style={{ color: '#79d7ff', fontWeight: 900, letterSpacing: 2, fontSize: 11 }}>TRYAMM • DEFENSE CONTRACTING</div><h1 style={{ margin: '5px 0', fontSize: 'clamp(22px,4vw,32px)' }}>Cybersecurity & Protected-Information Gate</h1></div>
        <button type="button" onClick={onClose} style={{ minHeight: 52, padding: '10px 18px', borderRadius: 12, background: '#16334a', color: '#fff', border: '1px solid #6eb8d0', fontWeight: 800 }}>Close</button>
      </header>

      <div role="alert" style={{ border: '2px solid #ffb454', background: '#392713', padding: 15, borderRadius: 12, lineHeight: 1.55 }}>
        <strong>DO NOT UPLOAD OR ENTER FCI, CUI, classified data, credentials, technical drawings or contract attachments here.</strong>
        <div>This readiness workspace is a planning checklist only. It is not a CMMC assessment, certification, authorization to operate, legal opinion or secure CUI enclave. No evidence files are accepted or saved.</div>
        <div style={{ marginTop: 9, color: '#ffe0a8' }}><strong>Current program notice (July 13, 2026):</strong> DoD suspended CMMC Phase II implementation requirements. Phase I self-assessment requirements remain in effect. Do not assume Phase II certification requirements apply or are waived for a specific contract; verify the current solicitation, incorporated clauses and latest DoD direction.</div>
      </div>

      <section style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', background: '#102234', padding: 14, borderRadius: 12 }}>
        <label style={{ display: 'grid', gap: 7, fontWeight: 750 }}>Information expected under this contract
          <select value={infoType} onChange={e => setInfoType(e.target.value as InfoType)} style={{ minHeight: 48, padding: 10, borderRadius: 8, background: '#07121c', color: '#fff', border: '1px solid #54738a' }}>
            <option value="unknown">Unknown / not confirmed — HOLD</option><option value="public">Public only — verify with owner</option><option value="fci">Federal Contract Information (FCI)</option><option value="cui">Controlled Unclassified Information (CUI)</option><option value="classified">Classified — STOP / separate security process</option>
          </select>
        </label>
        <label style={{ display: 'grid', gap: 7, fontWeight: 750 }}>Contract-required CMMC level
          <select value={requiredLevel} onChange={e => setRequiredLevel(e.target.value)} style={{ minHeight: 48, padding: 10, borderRadius: 8, background: '#07121c', color: '#fff', border: '1px solid #54738a' }}>
            <option value="not-confirmed">Not confirmed</option><option value="none">No CMMC level stated — obtain written determination</option><option value="level-1">Level 1</option><option value="level-2-self">Level 2 (Self)</option><option value="level-2-c3pao">Level 2 (C3PAO)</option><option value="level-3">Level 3 (DIBCAC)</option>
          </select>
        </label>
        <label style={{ display: 'grid', gap: 7, fontWeight: 750 }}>Required assessment type / contract basis
          <select value={assessmentType} onChange={e => setAssessmentType(e.target.value)} style={{ minHeight: 48, padding: 10, borderRadius: 8, background: '#07121c', color: '#fff', border: '1px solid #54738a' }}>
            <option value="not-confirmed">Not confirmed</option><option value="contract">Confirmed from solicitation / contract</option><option value="written-co">Written contracting officer clarification</option><option value="not-applicable">Written determination not applicable</option>
          </select>
        </label>
        <label style={{ display: 'grid', gap: 7, fontWeight: 750 }}>Contract / solicitation reference (non-sensitive ID only)
          <input value={contractRef} onChange={e => setContractRef(e.target.value)} placeholder="e.g. public solicitation number" style={{ minHeight: 46, padding: 10, borderRadius: 8, background: '#07121c', color: '#fff', border: '1px solid #54738a' }} />
        </label>
        <label style={{ display: 'grid', gap: 7, fontWeight: 750 }}>Contracts / security reviewer (name or role)
          <input value={reviewer} onChange={e => setReviewer(e.target.value)} placeholder="Reviewer responsible for validation" style={{ minHeight: 46, padding: 10, borderRadius: 8, background: '#07121c', color: '#fff', border: '1px solid #54738a' }} />
        </label>
      </section>

      <section aria-live="polite" style={{ border: '2px solid #ffb454', borderRadius: 12, padding: 15, background: '#241d15' }}>
        <div style={{ fontSize: 12, fontWeight: 900, letterSpacing: 1, color: '#ffca81' }}>RECEIPT / PROCESSING DECISION</div>
        <div style={{ fontSize: 19, fontWeight: 900, marginTop: 6 }}>{status}</div>
        <div style={{ marginTop: 8 }}>Verified checklist items: <strong>{complete} / {items.length}</strong></div>
        <div style={{ height: 9, background: '#364657', borderRadius: 20, marginTop: 9, overflow: 'hidden' }}><div style={{ width: (complete / items.length * 100) + '%', height: '100%', background: '#63c9a6' }} /></div>
      </section>

      <section style={{ display: 'grid', gap: 10 }}>
        <h2 style={{ margin: 0 }}>Mandatory contract-to-security review</h2>
        <p style={{ lineHeight: 1.6, color: '#c8d8e6', margin: 0 }}>Mark an item only after a responsible person has inspected current evidence. This checklist does not verify the evidence or create a CMMC status.</p>
        {items.map((item, index) => <label key={item.id} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0,1fr)', gap: 10, alignItems: 'start', padding: 13, border: '1px solid #345066', borderRadius: 10, background: checks[item.id] ? '#102d2a' : '#0e1c29' }}>
          <input type="checkbox" checked={!!checks[item.id]} onChange={e => setCheck(item.id, e.target.checked)} style={{ width: 24, height: 24, marginTop: 2 }} />
          <span><strong>{index + 1}. {item.label}</strong><span style={{ display: 'block', color: '#bfd0df', lineHeight: 1.55, marginTop: 4 }}>{item.detail}</span><span style={{ display: 'block', color: checks[item.id] ? '#85e2b8' : '#ffca81', fontSize: 12, marginTop: 5 }}>{checks[item.id] ? 'Marked reviewed — not independently verified' : 'Not yet reviewed'}</span></span>
        </label>)}
      </section>

      <section style={{ background: '#102234', padding: 15, borderRadius: 12, lineHeight: 1.65 }}>
        <h2 style={{ marginTop: 0 }}>Clause watchlist — verify the actual contract</h2>
        {clauseRefs.map(([clause, description]) => <div key={clause} style={{ marginBottom: 9 }}><strong>{clause}</strong> — {description}</div>)}
        <p style={{ marginBottom: 0, color: '#c5d8e8' }}>Also review incident reporting, preservation, subcontract flow-down, assessment access, records retention, export controls, privacy, intellectual property/data rights, insurance, supply-chain and cloud clauses. Clause applicability and current revisions must be confirmed by qualified contracts/security personnel.</p>
      </section>

      <section style={{ border: '1px solid #48627a', borderRadius: 12, padding: 15, lineHeight: 1.65 }}>
        <h2 style={{ marginTop: 0 }}>Non-negotiable release rules</h2>
        <ul><li>Unknown classification means HOLD. Ask the government information owner; do not guess.</li><li>Classified information is STOP. This workflow covers only unclassified contractor environments.</li><li>Never route protected data into public AI, HoloGPT, StreetVerse, consumer collaboration, analytics, telemetry, advertising, ordinary email or unapproved cloud services.</li><li>Keep CUI out of source code, GitHub issues, chat, screenshots, demo datasets, logs and support tickets.</li><li>Use a separately approved, contract-scoped environment and verified access controls before receipt.</li><li>Do not claim TRYAMM is CMMC certified or compliant until the required assessment/status and affirmation are verified.</li></ul>
      </section>

      <footer style={{ color: '#a9c1d5', fontSize: 12, lineHeight: 1.6 }}>Prototype only. Checklist state is temporary in this browser session and is not a controlled compliance record. Obtain a qualified CMMC assessor / Registered Practitioner and government-contracts counsel for scope and clause determinations.</footer>
    </main>
  </section>
}
