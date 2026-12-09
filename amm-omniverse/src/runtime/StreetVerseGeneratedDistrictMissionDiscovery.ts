export type GeneratedDistrictMissionAnchor = {
  missionId: string
  title: string
  category: 'exploration' | 'story' | 'business' | 'delivery' | 'racing' | 'puzzle'
  position: { x: number; y: number; z: number }
  radius: number
  clue?: string
}
export type GeneratedDistrictMissionDiscovery = GeneratedDistrictMissionAnchor & {
  cityId: string
  playerId: 'streetverse-player'
  rarity: 'common'
  locationId: string
  discoveredAt: string
  source: 'generated-district-proximity'
}
const validCategories = new Set(['exploration','story','business','delivery','racing','puzzle'])
const discovered = new Set<string>()

/** Validates authored manifest anchors; generated geometry never invents mission locations. */
export function validateGeneratedDistrictMissionAnchors(value: unknown): GeneratedDistrictMissionAnchor[] {
  if (value == null) return []
  if (!Array.isArray(value) || value.length > 100) throw new Error('Invalid generated district mission anchors')
  const ids = new Set<string>()
  return value.map((row, index) => {
    if (!row || typeof row !== 'object') throw new Error('Invalid mission anchor at index ' + index)
    const anchor = row as Record<string, unknown>
    const missionId = typeof anchor.missionId === 'string' ? anchor.missionId.trim() : ''
    const title = typeof anchor.title === 'string' ? anchor.title.trim() : ''
    const category = typeof anchor.category === 'string' ? anchor.category : ''
    const position = anchor.position as Record<string, unknown> | undefined
    const xyz = [position?.x, position?.y, position?.z]
    if (!missionId || missionId.length > 100 || ids.has(missionId) || !title || title.length > 160 || !validCategories.has(category) || !xyz.every(n => typeof n === 'number' && Number.isFinite(n) && Math.abs(n as number) <= 10000)) throw new Error('Invalid mission anchor fields')
    const radius = anchor.radius
    if (typeof radius !== 'number' || !Number.isFinite(radius) || radius < 1 || radius > 50) throw new Error('Mission anchor radius must be between 1 and 50')
    ids.add(missionId)
    return { missionId, title, category: category as GeneratedDistrictMissionAnchor['category'], position: { x: xyz[0] as number, y: xyz[1] as number, z: xyz[2] as number }, radius, clue: typeof anchor.clue === 'string' ? anchor.clue.slice(0, 300) : undefined }
  })
}

/** Call with the player's world-space position; discovery is once per session and requires manifest-authored anchors. */
export function discoverGeneratedDistrictMissions(cityId: string, anchors: GeneratedDistrictMissionAnchor[], playerPosition: { x: number; y: number; z: number }): GeneratedDistrictMissionDiscovery[] {
  const found: GeneratedDistrictMissionDiscovery[] = []
  for (const anchor of anchors) {
    const key = cityId + ':' + anchor.missionId
    if (discovered.has(key)) continue
    const dx = playerPosition.x - anchor.position.x
    const dy = playerPosition.y - anchor.position.y
    const dz = playerPosition.z - anchor.position.z
    if (dx * dx + dy * dy + dz * dz > anchor.radius * anchor.radius) continue
    discovered.add(key)
    found.push({ ...anchor, cityId, playerId: 'streetverse-player', rarity: 'common', locationId: cityId + ':' + anchor.missionId, discoveredAt: new Date().toISOString(), source: 'generated-district-proximity' })
  }
  return found
}
export function resetGeneratedDistrictMissionDiscoveryForTests() { discovered.clear() }
