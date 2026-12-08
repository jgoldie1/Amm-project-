export type VehicleLocationPurpose =
  | 'PICKUP_RETURN'
  | 'ROADSIDE_ASSISTANCE'
  | 'FLEET_OPERATIONS'
  | 'TRIP_MILEAGE'
  | 'THEFT_RECOVERY'

export type GeofenceKind = 'PICKUP' | 'RETURN' | 'SERVICE_AREA' | 'RESTRICTED'

export interface VehicleTrackingConsent {
  vehicleId: string
  ownerUserId: string
  enabled: boolean
  allowedPurposes: VehicleLocationPurpose[]
  consentedAt: string
  revokedAt?: string
}

export interface VehicleLocationEvent {
  vehicleId: string
  occurredAt: string
  latitude: number
  longitude: number
  accuracyMeters?: number
  source: 'AUTHORIZED_TELEMATICS_PROVIDER' | 'AUTHORIZED_DEVICE'
  purpose: VehicleLocationPurpose
}

export interface VehicleGeofence {
  id: string
  vehicleId?: string
  kind: GeofenceKind
  centerLatitude: number
  centerLongitude: number
  radiusMeters: number
  enabled: boolean
}

export const VEHICLE_TELEMATICS_RELEASE_GATES = Object.freeze({
  explicitOwnerConsentRequired: true,
  covertPersonTrackingAllowed: false,
  preciseLocationPubliclyVisible: false,
  serverAuthoritativeLocationEvents: true,
  providerCredentialsServerSideOnly: true,
  roleBasedLocationAccessRequired: true,
  accessAuditRequired: true,
  retentionLimitRequired: true,
  providerAuthorizationRequired: true,
  productionEndToEndTestRequired: true,
  liveTrackingEnabledByDefault: false,
})

export function canAcceptLocationEvent(input: {
  consent: VehicleTrackingConsent
  event: VehicleLocationEvent
  now?: string
}) {
  if (!input.consent.enabled || input.consent.revokedAt) return false
  if (input.consent.vehicleId !== input.event.vehicleId) return false
  if (!input.consent.allowedPurposes.includes(input.event.purpose)) return false
  if (!Number.isFinite(input.event.latitude) || input.event.latitude < -90 || input.event.latitude > 90) return false
  if (!Number.isFinite(input.event.longitude) || input.event.longitude < -180 || input.event.longitude > 180) return false
  if (!Number.isFinite(Date.parse(input.event.occurredAt))) return false
  const now = Date.parse(input.now ?? new Date().toISOString())
  const observed = Date.parse(input.event.occurredAt)
  const consented = Date.parse(input.consent.consentedAt)
  if (!Number.isFinite(now) || !Number.isFinite(consented)) return false
  if (!['AUTHORIZED_TELEMATICS_PROVIDER','AUTHORIZED_DEVICE'].includes(input.event.source)) return false
  if (input.event.accuracyMeters !== undefined && (!Number.isFinite(input.event.accuracyMeters) || input.event.accuracyMeters < 0)) return false
  return observed >= consented && observed >= now - 300_000 && observed <= now + 60_000
}

export function isInsideCircularGeofence(location: Pick<VehicleLocationEvent, 'latitude' | 'longitude'>, fence: VehicleGeofence) {
  if (!fence.enabled || !Number.isFinite(fence.radiusMeters) || fence.radiusMeters <= 0) return false
  if (![location.latitude, fence.centerLatitude].every(v=>Number.isFinite(v)&&Math.abs(v)<=90)) return false
  if (![location.longitude, fence.centerLongitude].every(v=>Number.isFinite(v)&&Math.abs(v)<=180)) return false
  const earthRadiusMeters = 6_371_000
  const toRad = (degrees: number) => degrees * Math.PI / 180
  const dLat = toRad(location.latitude - fence.centerLatitude)
  const dLon = toRad(location.longitude - fence.centerLongitude)
  const lat1 = toRad(fence.centerLatitude)
  const lat2 = toRad(location.latitude)
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  const distance = 2 * earthRadiusMeters * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0,1 - a)))
  return distance <= fence.radiusMeters
}

// Reuse the original geofence math. This is a local candidate event only;
// authenticated server ingestion and role checks must precede real fleet actions.
export function evaluateGeofenceTransition(input:{
 consent:VehicleTrackingConsent;previous:VehicleLocationEvent;current:VehicleLocationEvent;
 fence:VehicleGeofence;now:string
}){
 const {consent,previous,current,fence,now}=input
 if(!canAcceptLocationEvent({consent,event:previous,now})||!canAcceptLocationEvent({consent,event:current,now}))return null
 if(previous.vehicleId!==current.vehicleId||previous.purpose!==current.purpose||Date.parse(previous.occurredAt)>=Date.parse(current.occurredAt))return null
 if(fence.vehicleId&&fence.vehicleId!==current.vehicleId)return null
 if(!fence.enabled||!Number.isFinite(fence.radiusMeters)||fence.radiusMeters<=0||!Number.isFinite(fence.centerLatitude)||Math.abs(fence.centerLatitude)>90||!Number.isFinite(fence.centerLongitude)||Math.abs(fence.centerLongitude)>180)return null
 const classify=(e:VehicleLocationEvent)=>{
  if(e.accuracyMeters===undefined)return 'uncertain'
  const a=e.accuracyMeters
  if(a>=fence.radiusMeters)return 'uncertain'
  if(isInsideCircularGeofence(e,{...fence,radiusMeters:fence.radiusMeters-a}))return 'inside'
  if(!isInsideCircularGeofence(e,{...fence,radiusMeters:fence.radiusMeters+a}))return 'outside'
  return 'uncertain'
 }
 const before=classify(previous),after=classify(current)
 if(before===after||before==='uncertain'||after==='uncertain')return null
 return {fenceId:fence.id,kind:fence.kind,direction:after==='inside'?'ENTER':'EXIT',occurredAt:current.occurredAt,previewOnly:true,authoritative:false,automaticPenalty:false} as const
}
