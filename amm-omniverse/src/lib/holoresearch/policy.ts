// Pure policy core: no network, shell, credentials or deployment authority.
export const stages = ['detected','diagnosed','researched','proposed','tested','reviewed','authorized','verified'] as const;
export type Stage = typeof stages[number];
export type Incident = { id: string; stage: Stage; attempts: number; maxAttempts: number; evidence: string[] };
export function advance(i: Incident, next: Stage, evidence: string, approval = false): Incident {
  if (!i.id || !evidence.trim() || !Number.isSafeInteger(i.attempts) || !Number.isSafeInteger(i.maxAttempts) || i.attempts < 0 || i.maxAttempts < 1 || i.attempts > i.maxAttempts) throw new Error('Invalid incident or exhausted budget');
  const index = stages.indexOf(i.stage);
  if (index < 0 || stages[index + 1] !== next) throw new Error('Invalid transition');
  if (next === 'authorized' && !approval) throw new Error('Release approval required');
  return {...i, stage: next, evidence: [...i.evidence, evidence]};
}
export const researchModes = ['quick','deep','scientific','engineering','business','funding','financial','defensive-cyber','medical-literature','global','patent','game','ai-evaluation','historical'] as const;
export const integrations = ['HoloGPT','Jarvis','AppCare360','Mycelium','QOCB','SuperVQuantum','HoloLab','Oracle','CrossVerse','HoloHuman'] as const;

/** Consume a repair attempt before any external worker is dispatched. */
export function beginRepairAttempt(i: Incident): Incident {
  if (i.stage !== 'researched' || !Number.isSafeInteger(i.attempts) || !Number.isSafeInteger(i.maxAttempts) || i.attempts < 0 || i.maxAttempts < 1 || i.attempts >= i.maxAttempts) throw new Error('Repair dispatch denied');
  return {...i, attempts: i.attempts + 1};
}
export type ResearchBudget = { maxRequests: number; maxTokens: number; maxMilliseconds: number };
export function validateBudget(b: ResearchBudget): void {
  for (const n of [b.maxRequests,b.maxTokens,b.maxMilliseconds]) if (!Number.isSafeInteger(n) || n < 1) throw new Error('Invalid research budget');
}
export const requiredReleaseChecks = ['unit','integration','security','accessibility','visual','rollback'] as const;
export type ReleaseCheck = typeof requiredReleaseChecks[number];
export function releaseChecksComplete(checks: Partial<Record<ReleaseCheck, boolean>>): boolean {
  return requiredReleaseChecks.every(k => checks[k] === true);
}
