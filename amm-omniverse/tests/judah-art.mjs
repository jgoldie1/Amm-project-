import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const bytes = readFileSync('src/judah-a9b00d4a.webp')
assert.equal(createHash('sha256').update(bytes).digest('hex'), 'a9b00d4a09f8badda3c59f67b8357750085638ced5d528d1f573be7be6d8a8ef', 'Review changes to the approved lion artwork')
const entry = readFileSync('src/business-entry.tsx','utf8')
assert.ok(entry.includes("import lionMark from './judah-a9b00d4a.webp'") && entry.includes('src={lionMark}'), 'Restore the approved business entrance lion')
assert.ok(entry.includes('href="/streetverse?core=1"'))
