export const COMMON_TARGET_LANGUAGES:readonly Readonly<{tag:string;label:string}>[];
export function canonicalTargetLanguage(tag:string):string;
export function prepareUniversalTranslation(input:{text:string;targetTag:string}):{targetTag:string;original:string;question:string;automaticCapture:false;automaticPublication:false;accuracyVerified:false};
export function acceptTranslationResponse(result:unknown):string;
