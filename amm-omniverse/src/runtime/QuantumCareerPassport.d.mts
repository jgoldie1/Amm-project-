export const CAREER_PROGRESS_KEYS:Readonly<{world:string;literacy:string;markets:string}>;
export const CAREER_PATHS:ReadonlyArray<Readonly<{id:string;title:string;lessons:readonly string[];destination:string}>>;
type Passport={lessons:Array<{id:string;title:string;streetverse:boolean;literacy:boolean}>;marketLessons:Array<{id:string;title:string}>;pathways:Array<{id:string;title:string;lessons:readonly string[];destination:string;completed:number;total:number;foundationReviewed:boolean}>;learningXp:number;availableXp:number;source:'local-unverified-practice';credentialAwarded:false;employmentGuaranteed:false;externalExecutionAllowed:false;financialReward:false};
export function buildCareerPassport(input?:{worldMissionIds?:unknown;literacyIds?:unknown;marketIds?:unknown}):Passport;
export function readCareerPassport(storage:Pick<Storage,'getItem'>):Passport;
