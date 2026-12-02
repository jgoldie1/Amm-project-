import type {CaptureAsset,BusinessCaptureConsent,ExtractedFact} from './businessPassport'
export function recognitionFacts(asset:CaptureAsset,consent:BusinessCaptureConsent,results:unknown):ExtractedFact[]
export function reviewRecognitionFact(fact:ExtractedFact,decision:'accepted'|'corrected'|'removed',correctedValue?:string):ExtractedFact
