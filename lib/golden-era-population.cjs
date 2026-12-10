'use strict';

// Pure scheduling policy; no runtime side effects or external dependencies.
function planPopulation(agents, options = {}) {
  const { nearRadius = 40, farRadius = 160, maxDetailed = 32 } = options;
  if (!Array.isArray(agents) || !Number.isFinite(nearRadius) || !Number.isFinite(farRadius) || nearRadius < 0 || farRadius < nearRadius || !Number.isSafeInteger(maxDetailed) || maxDetailed < 0) {
    throw new TypeError('Invalid population configuration');
  }
  const seen = new Set();
  const ordered = agents.map(({ id, distance }) => {
    if (typeof id !== 'string' || !id || seen.has(id) || !Number.isFinite(distance) || distance < 0) throw new TypeError('Invalid agent');
    seen.add(id);
    return { id, distance };
  }).sort((a, b) => a.distance - b.distance || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  let detailed = 0;
  return ordered.map(({ id, distance }) => {
    let tier = distance <= farRadius ? 'coarse' : 'aggregate';
    if (distance <= nearRadius && detailed < maxDetailed) {
      tier = 'detailed';
      detailed++;
    }
    return { id, tier };
  });
}

module.exports = { planPopulation };
