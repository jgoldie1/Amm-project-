import {diagnoseApplicationHealth} from './quantum-app-doctor.js'
import {forecastDigitalWeather} from './quantum-digital-weather.js'
import {createHash} from 'node:crypto'
// Internal advisory routing only. Caller authenticates telemetry, tenant and alert history.
export function prepareEmergencyBroadcast({observations,timing,samples,openFingerprints=[],acknowledged=[],tenantId}={}){
 if(typeof tenantId!=='string'||! /^[a-zA-Z0-9_-]{1,80}$/.test(tenantId))throw new TypeError('Invalid tenant scope')
 if(!Array.isArray(acknowledged)||!Array.isArray(openFingerprints))throw new TypeError('Invalid incident history')
 const diagnosis=diagnoseApplicationHealth(observations,timing,openFingerprints)
 const weather=forecastDigitalWeather(samples,{now:timing?.now??Date.now()})
 const alerts=[]
 const add=(kind,key,severity,team)=>{
  const fingerprint=createHash('sha256').update(JSON.stringify(['tryamm-broadcast-v1',tenantId,kind,key,severity])).digest('hex')
  if(!alerts.some(a=>a.fingerprint===fingerprint))alerts.push({fingerprint,kind,key,severity,team,action:acknowledged.includes(fingerprint)?'already-acknowledged':'request-authorized-notification'})
 }
 for(const incident of diagnosis.incidents)add('incident',incident.service,['security','backend','financial'].includes(incident.service)?'critical':'warning',incident.team)
 for(const w of weather.warnings)add('resource-pressure',w.metric,w.observedLevel==='critical'?'critical':'warning','platform')
 return {alerts,evidenceRequests:diagnosis.evidenceRequests,weatherState:weather.state,healthState:diagnosis.assessment.severity,notificationsSent:0,ticketsCreated:0,humanApprovalRequired:true,automaticDeployment:false,evidenceAuthenticationRequired:true}
}
