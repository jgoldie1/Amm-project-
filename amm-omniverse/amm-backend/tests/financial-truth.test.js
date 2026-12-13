'use strict'

const assert = require('assert')
const {
  computeExpectedSettlement,
  reconciliationStatus,
  allocateProtectedCapital,
  assertAllocationConservesCash,
} = require('../lib/financial-truth')

assert.equal(computeExpectedSettlement({ grossMinor:10000, feeMinor:320, refundMinor:500 }), 9180)
assert.equal(reconciliationStatus({ expectedSettlementMinor:9180, netSettlementMinor:9180, providerSettled:true }), 'matched')
assert.equal(reconciliationStatus({ expectedSettlementMinor:9180, netSettlementMinor:9000, providerSettled:true }), 'mismatch')
assert.equal(reconciliationStatus({ expectedSettlementMinor:9180, netSettlementMinor:0, providerSettled:false }), 'pending')

const protectedFirst = allocateProtectedCapital({
  currency:'usd',
  realCashMinor:30000,
  requiredLiabilitiesMinor:10000,
  taxReserveMinor:5000,
  refundReserveMinor:3000,
  operatingReserveMinor:7000,
  growthInventoryMinor:2000,
  approvedDistributionMinor:1000,
  requested12dMinor:10000,
})

assert.deepEqual(protectedFirst, {
  requiredLiabilitiesMinor:10000,
  taxReserveMinor:5000,
  refundReserveMinor:3000,
  operatingReserveMinor:7000,
  growthInventoryMinor:2000,
  approvedDistributionMinor:1000,
  manufacturing12dMinor:2000,
  unallocatedMinor:0,
  currency:'USD',
})
assertAllocationConservesCash(30000, protectedFirst)

const noBypass = allocateProtectedCapital({
  realCashMinor:10000,
  requiredLiabilitiesMinor:10000,
  taxReserveMinor:1000,
  refundReserveMinor:1000,
  operatingReserveMinor:1000,
  growthInventoryMinor:0,
  approvedDistributionMinor:0,
  requested12dMinor:999999,
})
assert.equal(noBypass.manufacturing12dMinor, 0)
assertAllocationConservesCash(10000, noBypass)

console.log('financial truth tests passed')


async function verifyHealthProbeResilience() {
  const express = require('express')
  const { createFinancialTruthRouter } = require('../routes/financial-truth')
  let probes = 0
  let fail = false
  const supabase = {
    from() {
      probes++
      return { select(_columns, options) {
        assert.deepStrictEqual(options, { head:true })
        return { async limit(n) {
          assert.strictEqual(n, 1)
          await new Promise(resolve => setTimeout(resolve, 10))
          if (fail) throw new Error('mock dependency unavailable')
          return { error:null }
        } }
      } }
    }
  }
  const app = express()
  app.use('/finance', createFinancialTruthRouter({ supabase }))
  const server = app.listen(0, '127.0.0.1')
  try {
    if (!server.listening) await new Promise((resolve, reject) => { server.once('listening', resolve); server.once('error', reject) })
    const base = 'http://127.0.0.1:' + server.address().port
    const responses = await Promise.all(Array.from({length:8}, () => fetch(base + '/finance/health')))
    for (const response of responses) {
      assert.strictEqual(response.status, 200)
      assert.strictEqual(response.headers.get('cache-control'), 'no-store')
      const body = await response.json()
      assert.strictEqual(body.ok, true)
      assert.strictEqual(body.publicBalances, false)
    }
    assert.strictEqual(probes, 3, 'concurrent callers must share a single probe')
    const cached = await fetch(base + '/finance/health')
    await cached.json()
    assert.strictEqual(probes, 3, 'fresh probe must be reused')
    const protectedRoute = await fetch(base + '/finance/reconciliation')
    assert.strictEqual(protectedRoute.status, 401)
    await protectedRoute.text()
    // Mount an independent router to test a cold unhealthy dependency.
    fail = true
    app.use('/unhealthy', createFinancialTruthRouter({ supabase }))
    const unhealthy = await fetch(base + '/unhealthy/health')
    assert.strictEqual(unhealthy.status, 503)
    assert.strictEqual((await unhealthy.json()).ok, false)
    assert.strictEqual(probes, 6)
    console.log('financial health coalescing, caching, failure and authentication tests passed')
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}
verifyHealthProbeResilience().catch(error => { console.error(error); process.exitCode = 1 })
