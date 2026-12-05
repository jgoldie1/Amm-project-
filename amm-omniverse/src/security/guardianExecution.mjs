import { authorizeAutonomy } from './guardianPolicy.mjs';

// Preflight only: the trusted executor must atomically enforce the epoch at the side-effect boundary.
// The reader and clock must be supplied by trusted server infrastructure, never by an AI or client.
export async function guardianPreflight({readAuthority, grant, capability, clock = Date.now} = {}) {
  try {
    if (typeof readAuthority !== 'function' || typeof clock !== 'function') return {allowed:false};
    const snapshot = structuredClone(grant);
    const authority = await readAuthority();
    if (!authorizeAutonomy(authority, snapshot, capability, clock())) return {allowed:false};
    return {allowed:true, epoch:authority.epoch, capability, expiresAt:snapshot.expiresAt};
  } catch {
    return {allowed:false};
  }
}
