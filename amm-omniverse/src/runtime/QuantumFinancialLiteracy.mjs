// Original general financial education; not personalized financial advice or accredited certification.
export const LITERACY_LESSONS=Object.freeze([
  {
    "id": "budget",
    "title": "Money Management",
    "instructor": "NOVA",
    "lesson": "A budget compares expected income with planned expenses. Needs, obligations and savings goals should be considered before optional spending.",
    "question": "A fictional household receives $2,000 and plans $1,700 of expenses. What remains?",
    "options": [
      "$300",
      "$1,700",
      "$3,700"
    ],
    "answer": 0,
    "feedback": "Subtract expenses from income: $2,000 − $1,700 = $300."
  },
  {
    "id": "banking",
    "title": "Banking Academy",
    "instructor": "ARIA",
    "lesson": "Checking accounts are generally designed for transactions, while savings accounts can hold money for future needs. Compare fees, access and account terms.",
    "question": "What should you compare before choosing an account?",
    "options": [
      "Only the logo",
      "Fees, access, terms and applicable deposit protection",
      "An influencer's prediction"
    ],
    "answer": 1,
    "feedback": "Account terms and applicable protections matter."
  },
  {
    "id": "credit",
    "title": "Credit Academy",
    "instructor": "NOVA",
    "lesson": "Credit reports summarize reported borrowing and payment history. Scores are estimates based on scoring models, not a measure of personal worth.",
    "question": "What is a responsible first step when you find inaccurate credit information?",
    "options": [
      "Pay a stranger for a guaranteed score increase",
      "Ignore the error",
      "Review the records and use the appropriate dispute process"
    ],
    "answer": 2,
    "feedback": "Check accuracy and use legitimate dispute channels; no score change is guaranteed."
  },
  {
    "id": "debt",
    "title": "Debt Management",
    "instructor": "ARIA",
    "lesson": "Borrowing costs depend on the amount, interest, fees and repayment terms. Compare the total cost, not just the monthly payment.",
    "question": "Two loans have the same payment but different terms. What should you compare?",
    "options": [
      "Total repayment and fees",
      "Only the first payment",
      "Only the advertising headline"
    ],
    "answer": 0,
    "feedback": "A lower payment alone does not establish a lower total cost."
  },
  {
    "id": "savings",
    "title": "Savings Academy",
    "instructor": "NOVA",
    "lesson": "Savings goals can be broken into smaller steps. An emergency reserve can help cover unexpected expenses without relying on new borrowing.",
    "question": "Why keep a separate emergency reserve?",
    "options": [
      "To guarantee investment gains",
      "To prepare for unexpected essential expenses",
      "To increase trading volume"
    ],
    "answer": 1,
    "feedback": "A reserve helps prepare for unexpected needs."
  },
  {
    "id": "tax",
    "title": "Tax Education",
    "instructor": "NOVA",
    "lesson": "Keep accurate records of income, expenses and relevant documents. Filing obligations and deductions depend on jurisdiction and individual circumstances.",
    "question": "What is useful before seeking tax help?",
    "options": [
      "Invent expense receipts",
      "Delete income records",
      "Organize accurate records"
    ],
    "answer": 2,
    "feedback": "Accurate records support preparation; this lesson does not calculate taxes."
  },
  {
    "id": "investment",
    "title": "Investment Academy",
    "instructor": "ARIA",
    "lesson": "Investments can gain or lose value. Diversification can reduce concentration risk but cannot eliminate losses.",
    "question": "What does diversification accomplish?",
    "options": [
      "Guarantees profit",
      "May reduce concentration risk",
      "Prevents every loss"
    ],
    "answer": 1,
    "feedback": "Diversification spreads exposure, but risk remains."
  },
  {
    "id": "forex",
    "title": "Forex Academy",
    "instructor": "Kevon Forex",
    "lesson": "A currency pair expresses one currency in terms of another. Spreads, fees and leverage affect outcomes; leverage magnifies losses as well as gains.",
    "question": "What can leverage do?",
    "options": [
      "Magnify gains and losses",
      "Guarantee gains",
      "Remove currency risk"
    ],
    "answer": 0,
    "feedback": "Leverage increases exposure and can magnify losses."
  },
  {
    "id": "retirement",
    "title": "Retirement Academy",
    "instructor": "NOVA",
    "lesson": "Long-term planning considers time, contributions, expenses, inflation and uncertainty. Compound growth is a mathematical illustration, not a guaranteed investment return.",
    "question": "What should a retirement projection include?",
    "options": [
      "Only a guaranteed high return",
      "Only next month's expenses",
      "Assumptions, costs and uncertainty"
    ],
    "answer": 2,
    "feedback": "Projections depend on assumptions and may differ from actual outcomes."
  },
  {
    "id": "business",
    "title": "Entrepreneurship",
    "instructor": "JARVIS",
    "lesson": "Revenue is not the same as profit or cash flow. Businesses must account for operating costs, obligations and timing of receipts.",
    "question": "A fictional business receives $1,000 and incurs $700 in costs. What remains before other obligations?",
    "options": [
      "$1,700",
      "$300",
      "$700"
    ],
    "answer": 1,
    "feedback": "Revenue less those costs is $300, before other obligations."
  },
  {
    "id": "security",
    "title": "Financial Cybersecurity",
    "instructor": "ARIA",
    "lesson": "Verify unexpected requests through a trusted channel. Never give strangers passwords, one-time codes or account recovery information.",
    "question": "A caller demands your one-time banking code. What should you do?",
    "options": [
      "Share it immediately",
      "Post it online",
      "Decline and independently contact the institution"
    ],
    "answer": 2,
    "feedback": "Protect credentials and verify requests independently."
  },
  {
    "id": "stewardship",
    "title": "Kingdom Stewardship",
    "instructor": "NOVA",
    "lesson": "Responsible stewardship means honoring obligations, documenting decisions, protecting resources and reviewing affordability before committing support. Education is open to everyone.",
    "question": "Before promising a community contribution, what should be reviewed?",
    "options": [
      "Available resources and existing obligations",
      "A guaranteed future donation",
      "Only the desired contribution"
    ],
    "answer": 0,
    "feedback": "Review obligations and resources before committing funds."
  }
].map(l=>Object.freeze({...l,options:Object.freeze(l.options)})))
export function assessLiteracy(completed,lessonId,answer){
 if(!Array.isArray(completed)||completed.length>LITERACY_LESSONS.length||new Set(completed).size!==completed.length||!Array.from(completed).every(id=>LITERACY_LESSONS.some(l=>l.id===id)))throw Error('Invalid progress')
 const lesson=LITERACY_LESSONS.find(l=>l.id===lessonId)
 if(!lesson||!Number.isInteger(answer)||answer<0||answer>=lesson.options.length)throw Error('Invalid response')
 const correct=answer===lesson.answer
 const next=correct&&!completed.includes(lessonId)?[...completed,lessonId]:[...completed]
 return {completed:next,correct,feedback:lesson.feedback,xp:next.length*100,cashValueMinor:0,credentialAwarded:false,realTrading:false}
}
export function literacyBudget({incomeMinor,essentialMinor,obligationMinor,savingsMinor,optionalMinor}){
 const amounts=[incomeMinor,essentialMinor,obligationMinor,savingsMinor,optionalMinor]
 if(!amounts.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000))throw Error('Invalid fictional budget')
 const plannedMinor=essentialMinor+obligationMinor+savingsMinor+optionalMinor
 return {plannedMinor,remainingMinor:incomeMinor-plannedMinor,withinBudget:incomeMinor>=plannedMinor,simulation:true,sourceVerified:false,transferAuthorized:false}
}
