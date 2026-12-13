import React, { useEffect, useRef, useState } from 'react';

type Take = { id: string; created: string; blob: Blob };
function openVault(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('aniyah-local-takes-v1', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('takes', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function vault<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openVault();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction('takes', mode);
      const request = operation(tx.objectStore('takes'));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || new Error('Storage aborted'));
      tx.onerror = () => reject(tx.error || new Error('Storage failed'));
    });
  } finally { db.close(); }
}
export default function AniyahVocalBooth() {
  const [phase, setPhase] = useState<'idle'|'opening'|'recording'|'stopping'>('idle');
  const [take, setTake] = useState<Take|null>(null);
  const [saved, setSaved] = useState<Take[]>([]);
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('Ready for a manual vocal take.');
  const [busy, setBusy] = useState(false);
  const recorder = useRef<MediaRecorder|null>(null);
  const stream = useRef<MediaStream|null>(null);
  const active = useRef(false);
  const generation = useRef(0);
  const pending = useRef(false);
  const refresh = async () => {
    const items = await vault('readonly', s => s.getAll()) as Take[];
    if (active.current) setSaved(items.sort((a,b) => b.created.localeCompare(a.created)));
  };
  useEffect(() => {
    active.current = true;
    refresh().catch(() => { if(active.current) setStatus('Local take storage is unavailable.'); });
    return () => {
      active.current = false; generation.current++;
      const r = recorder.current;
      if (r && r.state !== 'inactive') { r.onstop = null; r.stop(); }
      stream.current?.getTracks().forEach(t => t.stop());
    };
  }, []);
  useEffect(() => {
    if (!take) { setUrl(''); return; }
    const next = URL.createObjectURL(take.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [take]);
  const start = async () => {
    if (pending.current || (recorder.current && recorder.current.state !== 'inactive')) return;
    pending.current = true;
    const token = ++generation.current;
    setPhase('opening');
    let input: MediaStream | null = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new Error('Microphone capture unavailable');
      input = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation:false, noiseSuppression:false, autoGainControl:false}});
      if (!active.current || token !== generation.current) { input.getTracks().forEach(t => t.stop()); return; }
      stream.current = input;
      const r = new MediaRecorder(input);
      recorder.current = r;
      const chunks: Blob[] = [];
      let failed = false;
      r.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
      r.onerror = () => { failed = true; input?.getTracks().forEach(t => t.stop()); if(active.current && token === generation.current){ setStatus('Recording failed. Previous take preserved.'); setPhase('idle'); } };
      r.onstop = () => {
        input?.getTracks().forEach(t => t.stop());
        if(!active.current || token !== generation.current) return;
        setPhase('idle');
        if(failed) return;
        const blob = new Blob(chunks,{type:r.mimeType || chunks[0]?.type || ''});
        if(!blob.size){setStatus('No audio captured. Previous take preserved.');return;}
        setTake({id:crypto.randomUUID(),created:new Date().toISOString(),blob});
        setStatus('Take captured. Play, download or save it locally before recording again.');
      };
      r.start(1000);
      setPhase('recording'); setStatus('Recording microphone. Tap Punch Out to stop.');
    } catch {
      input?.getTracks().forEach(t=>t.stop());
      if(active.current && token === generation.current){setPhase('idle');setStatus('Microphone unavailable or permission denied.');}
    } finally { pending.current = false; }
  };
  const stop = () => {
    if(recorder.current?.state === 'recording'){setPhase('stopping');recorder.current.stop();}
  };
  const save = async () => {
    if(!take || busy) return;
    setBusy(true);
    try { await vault('readwrite', s=>s.put(take)); await refresh(); if(active.current)setStatus('Take saved in this browser. Download a backup.'); }
    catch { if(active.current)setStatus('Save failed. Download your take before leaving.'); }
    finally { if(active.current)setBusy(false); }
  };
  const remove = async (id:string) => {
    if(!window.confirm('Delete this local saved take?')) return;
    try {await vault('readwrite',s=>s.delete(id));await refresh();}catch{setStatus('Delete failed.');}
  };
  const ready = phase === 'idle';
  const currentSaved = !!take && saved.some(t=>t.id===take.id);
  return <section aria-label="Manual vocal recording" style={{marginTop:24}}>
    <h2>Quantum Vocal Booth — Manual Takes</h2>
    <p>Use headphones. This captures separate takes; timeline punch replacement and synchronized beat monitoring are not connected yet.</p>
    <p>Local takes are stored in this browser, not your account or cloud. Other users of this browser profile may access them. Download backups.</p>
    <button type="button" disabled={!ready||busy} onClick={()=>{if(take&&!currentSaved&&!window.confirm('Replace the unsaved preview? Download or save it first to keep it.'))return;void start();}} style={{width:'100%',minHeight:54}}>Punch In — Record</button>
    <button type="button" disabled={phase!=='recording'} onClick={stop} style={{width:'100%',minHeight:54}}>Punch Out — Stop</button>
    <p role="status">{status}</p>
    {take && url && <div><audio controls src={url} style={{width:'100%'}}/><a href={url} download={'aniyah-take-'+take.id+(take.blob.type.includes('mp4')?'.m4a':take.blob.type.includes('ogg')?'.ogg':take.blob.type.includes('webm')?'.webm':'.audio')}>Download original take</a><button type="button" disabled={!ready||busy} onClick={()=>void save()} style={{width:'100%',minHeight:48}}>Save take locally</button></div>}
    <h3>Saved local takes</h3>
    {saved.map(t=><div key={t.id}><span>{new Date(t.created).toLocaleString()} • {Math.ceil(t.blob.size/1024)} KB</span><button type="button" disabled={!ready||busy} onClick={()=>{if(take&&!currentSaved&&!window.confirm('Replace unsaved preview?'))return;setTake(t);}}>Open take</button><button type="button" disabled={!ready||busy} onClick={()=>void remove(t.id)}>Delete saved take</button></div>)}
  </section>;
}
