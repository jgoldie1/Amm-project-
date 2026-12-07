'use strict';
// Digital avatar planning only. No physical actuation or neural-reading claims.
const actions = Object.freeze({
  wave: { clip: 'wave', durationMs: 1800 },
  nod: { clip: 'nod', durationMs: 900 },
  sit: { clip: 'sit', durationMs: 1500 },
  stand: { clip: 'stand', durationMs: 1500 },
  idle: { clip: 'idle', durationMs: 1000 }
});
function previewEmbodiment(input) {
  if (!input || input.consent !== true) return { ok: false, reason: 'CONSENT_REQUIRED' };
  if (input.target !== 'digital-avatar') return { ok: false, reason: 'DIGITAL_ONLY' };
  if (typeof input.action !== 'string' || !Object.hasOwn(actions,input.action)) return { ok: false, reason: 'UNSUPPORTED_ACTION' };
  return { ok: true, mode: 'preview', executionAuthorized: false,
    source: 'genie-in-the-body', assetProvider: 'mind-over-matter',
    motion: {...actions[input.action]}, requiresRigValidation: true };
}
module.exports = { previewEmbodiment };
