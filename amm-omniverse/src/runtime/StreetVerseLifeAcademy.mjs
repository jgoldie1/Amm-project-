import {LITERACY_LESSONS} from './QuantumFinancialLiteracy.mjs'
// Fictional life-skills learning quests. Never authorize financial, security or other external actions.
const extra=[
  {
    "id": "math",
    "title": "Market Mathematics",
    "instructor": "NOVA",
    "lesson": "A market worker compares unit prices. Divide the total price by the number of items.",
    "question": "Six fictional items cost $12. What is the cost per item?",
    "options": [
      "$6",
      "$2",
      "$12"
    ],
    "answer": 1,
    "feedback": "12 divided by 6 is 2."
  },
  {
    "id": "science",
    "title": "Science Discovery Lab",
    "instructor": "NOVA",
    "lesson": "A controlled experiment changes one variable while keeping other conditions consistent.",
    "question": "Which experiment best tests whether light affects plant growth?",
    "options": [
      "Change light and water together",
      "Use different species and soil",
      "Change light while keeping other conditions alike"
    ],
    "answer": 2,
    "feedback": "Changing one variable makes comparison more useful."
  },
  {
    "id": "reading",
    "title": "Library Evidence Quest",
    "instructor": "NOVA",
    "lesson": "A summary should reflect the source and distinguish evidence from interpretation.",
    "question": "A source says a test was attempted, not passed. What should your report say?",
    "options": [
      "The test was attempted; results are not established",
      "The test passed",
      "The project is certified"
    ],
    "answer": 0,
    "feedback": "Report what evidence actually supports."
  },
  {
    "id": "hebrew",
    "title": "Hebrew Language Discovery",
    "instructor": "NOVA",
    "lesson": "Modern Hebrew is generally written right to left. Ancient Hebrew scripts and modern Hebrew script have distinct historical forms.",
    "question": "Which direction is modern Hebrew generally read?",
    "options": [
      "Left to right",
      "Right to left",
      "Only vertically"
    ],
    "answer": 1,
    "feedback": "Hebrew is generally written and read right to left."
  },
  {
    "id": "coding",
    "title": "Quantum Coding Apprentice",
    "instructor": "JARVIS",
    "lesson": "A program can use a condition to choose between actions. Testing includes both expected and unexpected inputs.",
    "question": "If a program checks whether a number is greater than zero, what cases should you test?",
    "options": [
      "Only positive numbers",
      "Only one random number",
      "Positive, zero and negative numbers"
    ],
    "answer": 2,
    "feedback": "Boundary cases reveal problems missed by testing only successful inputs."
  },
  {
    "id": "cybersecurity",
    "title": "Cyber Guardian Training",
    "instructor": "JARVIS",
    "lesson": "Security testing must be limited to systems you own or are authorized to test.",
    "question": "Before testing a business website for vulnerabilities, what do you need?",
    "options": [
      "Explicit authorization and scope",
      "A public website address only",
      "A customer password"
    ],
    "answer": 0,
    "feedback": "Authorization and scope are essential."
  },
  {
    "id": "career",
    "title": "First Career Interview",
    "instructor": "ARIA",
    "lesson": "A job interview should describe your experience accurately and ask about responsibilities, compensation and expectations.",
    "question": "What should you do if asked about a skill you have not yet learned?",
    "options": [
      "Claim professional expertise",
      "Explain your current experience and willingness to learn",
      "Invent a credential"
    ],
    "answer": 1,
    "feedback": "Accurate descriptions build trust."
  },
  {
    "id": "logistics",
    "title": "Community Supply Mission",
    "instructor": "JARVIS",
    "lesson": "Resource delivery planning requires documented inventory, safety holds and transport capacity.",
    "question": "A fictional storehouse has 40 boxes, 10 held and capacity for 25. How many are candidates for review?",
    "options": [
      "40",
      "30",
      "25"
    ],
    "answer": 2,
    "feedback": "Available candidates are limited by both usable stock and transport capacity; actual distribution needs verification."
  }
]
export const LIFE_LESSONS=Object.freeze([...LITERACY_LESSONS,...extra].map(l=>Object.freeze({...l,options:Object.freeze([...l.options])})))
export function checkLifeAnswer(id,answer){
 const lesson=LIFE_LESSONS.find(l=>l.id===id)
 if(!lesson||!Number.isInteger(answer)||answer<0||answer>=lesson.options.length)throw Error('Invalid learning challenge')
 return {correct:lesson.answer===answer,feedback:lesson.feedback,lessonId:id,externalExecutionAllowed:false,cashValueMinor:0,credentialAwarded:false}
}
export function lifeLearningXp(ids){
 if(!Array.isArray(ids))throw Error('Invalid local learning progress')
 return LIFE_LESSONS.filter(l=>ids.includes('streetverse-life-'+l.id)).length*100
}
