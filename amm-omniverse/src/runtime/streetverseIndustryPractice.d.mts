export type Lane={id:string;name:string;steps:{id:string;label:string}[];fictional:true;professionalCertification:false}
export type Practice={schema:'tryamm.industry-practice.v1';cityId:string;laneId:string;completed:string[];simulationOnly:true;professionalCertification:false;realEconomicAuthority:false}
export function listIndustryLanes():Lane[]
export function startIndustryPractice(cityId:string,laneId:string):Practice
export function advanceIndustryPractice(state:Practice,stepId:string):Practice
export function summarizeIndustryPractice(state:Practice):{cityId:string;laneId:string;stepsCompleted:number;totalSteps:number;complete:boolean;selfAttested:true;simulationOnly:true;professionalCertification:false;realEconomicAuthority:false}
