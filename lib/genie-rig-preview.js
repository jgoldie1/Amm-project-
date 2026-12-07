'use strict';
const { previewEmbodiment } = require('./genie-embodiment-preview');
function previewRigMotion(input, inventory) {
  const plan = previewEmbodiment(input);
  if (!plan.ok) return plan;
  if (!inventory || typeof inventory.rigId !== 'string' || !inventory.rigId.trim() ||
      !Number.isSafeInteger(inventory.jointCount) || inventory.jointCount < 1 ||
      !Array.isArray(inventory.clips)) return { ok:false, reason:'RIG_INVENTORY_REQUIRED' };
  const matches = inventory.clips.filter(clip => clip && clip.name === plan.motion.clip);
  if (matches.length !== 1) return { ok:false, reason:'CLIP_MISSING_OR_AMBIGUOUS' };
  const clip = matches[0];
  if (!Number.isFinite(clip.durationSeconds) || clip.durationSeconds <= 0 ||
      !Number.isSafeInteger(clip.trackCount) || clip.trackCount < 1)
    return { ok:false, reason:'INVALID_CLIP_METADATA' };
  return { ...plan, rigId:inventory.rigId, motion:{clip:clip.name,durationMs:Math.round(clip.durationSeconds*1000)}, inventoryMatched:true, requiresRigValidation:true, executionAuthorized:false };
}
module.exports = { previewRigMotion };
