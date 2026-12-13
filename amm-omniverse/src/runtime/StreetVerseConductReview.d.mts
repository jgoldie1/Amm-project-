import type {ModerationReason,SubmitReportInput} from '../services/moderation'
export const CONDUCT_REASONS:readonly ModerationReason[];
export function prepareConductReport(input:{cityId:string;reason:ModerationReason;reportedUserId?:string;observation:string;mediaRef?:string;caption?:string}):SubmitReportInput&{reviewOnly:true;accountSanctionAuthorized:false;publicPostingAuthorized:false};
export function practiceTrafficTicket(scenario:string):{scenario:string;caption:string;status:'fictional-training-draft';fineMinor:0;accountSanctionAuthorized:false;realPenaltyAuthorized:false;publicPostingAuthorized:false};
