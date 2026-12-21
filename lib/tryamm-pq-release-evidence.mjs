// Optional, local-only release evidence encryption. Does not confer release authority.
import { createPublicKey, createPrivateKey, createHash, encapsulate, decapsulate,
  hkdfSync, createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

export const MAX_EVIDENCE_PLAINTEXT = 64 * 1024
export const MAX_EVIDENCE_ENVELOPE = 96 * 1024
const SCHEMA = 'tryamm.release-evidence.ml-kem-768-aes-256-gcm.v1'
const sha = v => typeof v === 'string' && /^[a-f0-9]{40}$/.test(v)
const hex = (v, n) => typeof v === 'string' && v.length === n * 2 && /^[a-f0-9]+$/.test(v)
const invalid = () => { throw Error('Invalid encrypted release observation') }
const publicFingerprint = key => createHash('sha256').update(key.export({type:'spki',format:'der'})).digest('hex')
const keyFor = (input, type) => {
 const key = input?.type === type ? input : type === 'public' ? createPublicKey(input) : createPrivateKey(input)
 if (key.type !== type || key.asymmetricKeyType !== 'ml-kem-768') invalid()
 return key
}
const aadFor = e => Buffer.from(JSON.stringify([SCHEMA,e.revision,e.recipient,e.kem,e.salt,e.iv]),'utf8')
const derive = (shared,salt) => Buffer.from(hkdfSync('sha256',shared,salt,Buffer.from(SCHEMA),32))

export function sealReleaseEvidence(plaintext, recipientPublicKey, revision) {
 if (!Buffer.isBuffer(plaintext) || plaintext.length < 1 || plaintext.length > MAX_EVIDENCE_PLAINTEXT || !sha(revision)) invalid()
 const key = keyFor(recipientPublicKey,'public')
 const {sharedKey,ciphertext} = encapsulate(key)
 const salt = randomBytes(32), iv = randomBytes(12)
 let secret
 try {
  secret = derive(sharedKey,salt)
  const e = {schema:SCHEMA,revision,recipient:publicFingerprint(key),kem:ciphertext.toString('hex'),salt:salt.toString('hex'),iv:iv.toString('hex')}
  const cipher = createCipheriv('aes-256-gcm',secret,iv,{authTagLength:16})
  cipher.setAAD(aadFor(e))
  const data = Buffer.concat([cipher.update(plaintext),cipher.final()])
  return Buffer.from(JSON.stringify({...e,tag:cipher.getAuthTag().toString('hex'),data:data.toString('base64')}),'utf8')
 } finally { sharedKey.fill(0);secret?.fill(0) }
}

export function openReleaseEvidence(bytes, recipientPrivateKey, expectedRevision) {
 if (!Buffer.isBuffer(bytes) || bytes.length < 1 || bytes.length > MAX_EVIDENCE_ENVELOPE || !sha(expectedRevision)) invalid()
 let shared, secret
 try {
  const e = JSON.parse(bytes.toString('utf8'))
  if (!e || e.schema !== SCHEMA || e.revision !== expectedRevision || !hex(e.recipient,32) ||
   !hex(e.kem,1088) || !hex(e.salt,32) || !hex(e.iv,12) || !hex(e.tag,16) ||
   typeof e.data !== 'string' || e.data.length > 4*Math.ceil(MAX_EVIDENCE_PLAINTEXT/3)) invalid()
  const data = Buffer.from(e.data,'base64')
  if (!data.length || data.length > MAX_EVIDENCE_PLAINTEXT || data.toString('base64') !== e.data) invalid()
  const key = keyFor(recipientPrivateKey,'private')
  if (publicFingerprint(createPublicKey(key)) !== e.recipient) invalid()
  shared = decapsulate(key,Buffer.from(e.kem,'hex'))
  secret = derive(shared,Buffer.from(e.salt,'hex'))
  const decipher = createDecipheriv('aes-256-gcm',secret,Buffer.from(e.iv,'hex'),{authTagLength:16})
  decipher.setAAD(aadFor(e))
  decipher.setAuthTag(Buffer.from(e.tag,'hex'))
  return Buffer.concat([decipher.update(data),decipher.final()])
 } catch { invalid() } finally { shared?.fill(0);secret?.fill(0) }
}
