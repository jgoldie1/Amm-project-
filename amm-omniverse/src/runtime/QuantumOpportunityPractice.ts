import {planPurpose} from './QuantumPurposeRouter.ts'
// Local educational practice; not an accredited assessment or employment decision.
export const OPPORTUNITY_EXERCISES=[
 {id:'customer',question:'A business owner asks for a website. What should you do first?',options:['Promise immediate delivery without review','Ask about needs, budget and delivery requirements','Collect payment before discussing scope'],answer:1,feedback:'Understand needs and agree on scope before promising delivery.'},
 {id:'privacy',question:'A customer sends private account credentials. What should you do?',options:['Copy them into shared chat','Forward them to every team member','Avoid storing them and direct the customer to secure credential setup'],answer:2,feedback:'Use secure authorization and avoid collecting secrets in chat.'},
 {id:'quality',question:'A website is built but the mobile checkout is untested. What comes next?',options:['Test the journey and review evidence before release','Advertise successful checkout immediately','Skip testing to save time'],answer:0,feedback:'Verify quality and communicate honestly before offering a live service.'}
] as const
export function assessOpportunityPractice(answers:readonly number[]){
 if(!Array.isArray(answers)||answers.length!==OPPORTUNITY_EXERCISES.length||answers.some(a=>!Number.isInteger(a)||a<0||a>2))throw Error('Complete all practice questions')
 const results=OPPORTUNITY_EXERCISES.map((q,i)=>({id:q.id,correct:answers[i]===q.answer,feedback:q.feedback}))
 const score=results.filter(q=>q.correct).length
 return {results,score,total:results.length,practiceComplete:score===results.length,credentialAwarded:false,employmentGuaranteed:false}
}
export function prepareOpportunityReview(answers:readonly number[]){
 const assessment=assessOpportunityPractice(answers)
 if(!assessment.practiceComplete)throw Error('Review feedback and complete the practice first')
 const plan=planPurpose({purposeId:'ai-cafe',taskId:'opportunity-practice',goal:'Review a simulated website customer onboarding assignment and prepare a supervised practice task'})
 return {assessment,plan,assignmentExecuted:false,realIncomeEarned:false,externalExecutionAllowed:false}
}
