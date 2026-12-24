import {reviewForexOffer} from './quantumForexComplianceReview.mjs';
import {runTwentyDollarLab} from './quantumTwentyDollarLab.mjs';
export const STUDY=Object.freeze([
 {id:'series3',title:'Series 3 preparation',topics:['Futures terminology','Margin and risk','Hedging','Orders','Regulation']},
 {id:'series34',title:'Series 34 preparation',topics:['Forex terminology','Bid and ask','Leverage','Retail forex rules','Disclosures']}
]);
export const OFFICIAL_STUDY='https://www.nfa.futures.org/registration-membership/study-outlines/';
export const QUESTIONS=Object.freeze([
 {id:'spread',question:'What is the difference between bid and ask?',options:['Spread','Dividend','Deposit'],correct:0,explanation:'The spread is a transaction cost.'},
 {id:'margin',question:'Can leverage magnify losses?',options:['No','Yes'],correct:1,explanation:'Leverage magnifies exposure and potential losses.'},
 {id:'practice',question:'Does a profitable fictional backtest prove future profits?',options:['Yes','No'],correct:1,explanation:'Simulated performance is not proof of future results.'}
]);
export function gradeLesson(answers){if(!answers||typeof answers!=='object')throw Error('Answers required');return {correct:QUESTIONS.filter(q=>answers[q.id]===q.correct).length,total:QUESTIONS.length,officialExam:false,credentialIssued:false}}
export function reviewAcademy({offer={mode:'education'},quotes,documents={},funds={}}={}){
 const compliance=reviewForexOffer(offer);
 const required=['nfaResponse','legalClassification','examRequirements','brokerPracticeAuthorization','securityReview','auditReview','financialSeparationReview','regressionEvidence'];
 const missing=required.filter(k=>!Object.hasOwn(documents,k)||typeof documents[k]!=='string'||!documents[k].trim());
 for(const k of ['companyCents','educationCents','charityCents','customerCents'])if(Object.hasOwn(funds,k)&&(!Number.isSafeInteger(funds[k])||funds[k]<0))throw Error('Invalid reported funds');
 return {compliance,missing,simulation:quotes?runTwentyDollarLab({quotes}):null,reportedFundsVerified:false,practiceBrokerConnected:false,liveTradingAuthorized:false,billingAuthorized:false,credentialIssued:false,reviewOnly:true}
}
