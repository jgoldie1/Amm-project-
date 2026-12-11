import type { ResearchBudget } from './policy'
import { validateBudget } from './policy'

/** Cooperative per-job limits. Provider adapters must honor AbortSignal and report actual usage. */
export function createResearchMeter(budget: ResearchBudget, now: () => number = Date.now) {
 validateBudget(budget)
 const limits = {...budget}
 const start = now()
 let requests = 0
 let tokens = 0
 const controller = new AbortController()
 const timer = setTimeout(() => controller.abort(), limits.maxMilliseconds)
 function check() {
  if (controller.signal.aborted || now() - start >= limits.maxMilliseconds) {
   controller.abort()
   throw new Error('Research deadline exceeded or cancelled')
  }
 }
 return {
  signal: controller.signal,
  reserve(maxTokens: number) {
   check()
   if (!Number.isSafeInteger(maxTokens) || maxTokens < 1 || requests >= limits.maxRequests || maxTokens > limits.maxTokens - tokens) throw new Error('Research budget exhausted')
   requests++
   tokens += maxTokens
  },
  snapshot() { return {requests, reservedTokens:tokens, elapsedMilliseconds:now()-start, cancelled:controller.signal.aborted} },
  close() { clearTimeout(timer); controller.abort() }
 }
}
