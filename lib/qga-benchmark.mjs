// QGA: dependency-free frame timing statistics; no renderer changes.
export function summarizeFrames(samples) {
  if (!Array.isArray(samples) || samples.length < 2 || samples.length > 100000 ||
      Array.from(samples).some(v => !Number.isFinite(v) || v <= 0 || v > 60000)) {
    throw new RangeError('Expected 2–100000 positive finite frame durations in milliseconds');
  }
  const sorted = [...samples].sort((a,b) => a-b);
  const percentile = p => sorted[Math.ceil(p * sorted.length)-1];
  const mean = sorted.reduce((a,b)=>a+b,0)/sorted.length;
  return {count: sorted.length, meanMs: mean, p50Ms: percentile(.5),
    p95Ms: percentile(.95), p99Ms: percentile(.99), averageFps: 1000/mean,
    over16_67Ms: sorted.filter(v=>v>1000/60).length,
    over33_33Ms: sorted.filter(v=>v>1000/30).length};
}
// Run only in a visible browser tab; measures frame intervals, not GPU execution.
export async function measureFrames({count=240,warmup=90}={}) {
  if (!Number.isInteger(count) || count<2 || count>3600 ||
      !Number.isInteger(warmup) || warmup<0 || warmup>3600) throw new RangeError('Invalid frame count');
  if (typeof document==='undefined' || typeof requestAnimationFrame!=='function') throw new Error('Browser required');
  return new Promise((resolve,reject)=>{
    let previous, skipped=0, id, timer;
    const samples=[];
    const cleanup=()=>{cancelAnimationFrame(id);clearTimeout(timer);document.removeEventListener('visibilitychange',visibility);};
    const fail=()=>{cleanup();reject(new Error('Benchmark interrupted or timed out'));};
    const visibility=()=>{if(document.hidden)fail();};
    const tick=t=>{
      if(document.hidden){fail();return;}
      if(previous!==undefined){
        if(skipped<warmup) skipped++;
        else samples.push(t-previous);
      }
      previous=t;
      if(samples.length===count){cleanup();try{resolve(summarizeFrames(samples));}catch(e){reject(e);}return;}
      id=requestAnimationFrame(tick);
    };
    document.addEventListener('visibilitychange',visibility);
    timer=setTimeout(fail,120000);
    if(document.hidden){fail();return;}
    id=requestAnimationFrame(tick);
  });
}
