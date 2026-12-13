import {useState} from 'react'

const connectionSteps = [
  'Identify the aircraft brand, exact model, and fleet platform.',
  'Connect read-only aircraft status through the provider sandbox.',
  'Send Holo Delivery quote requests through the TRYAMM backend.',
  'Have the operator verify the route and the insurer verify coverage.',
  'Verify signed provider events before recording delivery evidence.',
]

const demoEvidence = JSON.stringify({
  schema: 'tryamm.crown.demo-evidence.v1',
  deliveryId: 'crown-demo-001',
  events: ['pickup-confirmed', 'handoff-confirmed', 'delivery-confirmed'],
})

export default function CrownOperationControlCenter() {
  const [model, setModel] = useState('')
  const [platform, setPlatform] = useState('')
  const [summary, setSummary] = useState('')
  const [proof, setProof] = useState('')
  const [working, setWorking] = useState(false)

  async function previewEvidence() {
    setWorking(true)
    try {
      const bytes = new TextEncoder().encode(demoEvidence)
      const digest = await crypto.subtle.digest('SHA-256', bytes)
      const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
      setProof(fingerprint)
    } catch {
      setProof('The browser could not create the demo fingerprint.')
    } finally {
      setWorking(false)
    }
  }

  return <section aria-labelledby="crown-operations-title" style={{marginTop:16,padding:16,border:'1px solid #5698b0',borderRadius:14,background:'#071724'}}>
    <h2 id="crown-operations-title">Crown Operation Control Center</h2>
    <p>Planning pilot for TRYAMM.online, Holo Delivery, and your drone provider. Aircraft connection, coverage, and QOCB publishing are pending.</p>
    <form onSubmit={event=>{
      event.preventDefault()
      setSummary(platform.trim()
        ? `For ${model.trim()}, verify that ${platform.trim()} supports sandbox access to read-only aircraft status.`
        : `For ${model.trim()}, identify the manufacturer’s fleet platform or a delivery operator that supports it.`)
    }} style={{display:'grid',gap:8,maxWidth:480}}>
      <label htmlFor="crown-model">Drone brand and model</label>
      <input id="crown-model" value={model} maxLength={100} required onChange={event=>{setModel(event.target.value);setSummary('')}} style={input}/>
      <label htmlFor="crown-platform">Fleet app or provider, if known</label>
      <input id="crown-platform" value={platform} maxLength={100} onChange={event=>{setPlatform(event.target.value);setSummary('')}} style={input}/>
      <button type="submit" disabled={!model.trim()} style={button}>Show connection plan</button>
    </form>
    {summary && <p role="status">{summary}</p>}
    <ol>{connectionSteps.map(step=><li key={step}>{step}</li>)}</ol>
    <h3>Secure delivery evidence</h3>
    <p>Keep customer addresses, photos, and insurance documents in restricted encrypted storage. A future QOCB integration can record fingerprints of verified events for later comparison.</p>
    <button type="button" onClick={()=>void previewEvidence()} disabled={working} style={button}>Preview demo evidence fingerprint</button>
    {proof && <p role="status" style={{overflowWrap:'anywhere'}}><strong>Local SHA-256 preview</strong><br/>{proof}</p>}
    <h3>Insurance review</h3>
    <p>Ask the operator and insurer to confirm aircraft damage, third-party liability, and package loss coverage for the proposed service. The delivery timeline and proof of handoff can support a claim review.</p>
  </section>
}

const input = {minHeight:44,padding:'4px 10px',borderRadius:8,border:'1px solid #78b9cc',background:'#06111d',color:'#fff'}
const button = {minHeight:44,padding:'8px 12px',borderRadius:8,border:'1px solid #78b9cc',background:'#123447',color:'#fff'}
