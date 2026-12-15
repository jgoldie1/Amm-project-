export const ENTERTAINMENT_CHANNELS:readonly string[];
export function reviewEntertainmentRelease(input:{title:string;channels:string[];reviewed?:Record<string,boolean>}):Readonly<{title:string;channels:readonly string[];missing:readonly string[];status:'review-required'|'human-approval-required';rightsVerified:false;broadcastAuthorized:false;paymentAuthorized:false;publishAuthorized:false}>;
