import type {ModerationReason,SubmitReportInput} from '../services/moderation'
export const LIVE_REPORT_REASONS:readonly ModerationReason[];
export const AGENCY_SAFETY_REVIEW:readonly string[];
export function prepareLiveSafetyReport(input:{room:string;reason:ModerationReason;observation?:string;messageId?:string;youthViewerOnly?:boolean}):SubmitReportInput&{accountSanctionAuthorized:false};
