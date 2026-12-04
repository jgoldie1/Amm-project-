// Pure policy foundation. Inputs must come from independently authenticated server state.
// Not a persistent authority store or a production execution gateway.
export function authorizeAutonomy(authority, grant, capability, now) {
  const validEpoch = n => Number.isSafeInteger(n) && n >= 0;
  if (!authority || authority.mode !== 'enabled' || !validEpoch(authority.epoch)) return false;
  if (!grant || !validEpoch(grant.epoch) || grant.epoch !== authority.epoch) return false;
  if (!Number.isSafeInteger(now) || now < 0 || !Number.isSafeInteger(grant.expiresAt) || grant.expiresAt <= now) return false;
  if (typeof capability !== 'string' || !capability || !Array.isArray(authority.allowedCapabilities) || !Array.isArray(grant.capabilities)) return false;
  if (['guardian.restore','guardian.configure','guardian.credentials','treasury.approve','contract.activate','industrial.actuate'].includes(capability)) return false;
  return authority.allowedCapabilities.includes(capability) && grant.capabilities.includes(capability);
}
