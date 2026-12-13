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
const industries=[
  {
    "id": "healthcare",
    "title": "Hospital Operations",
    "instructor": "ARIA",
    "lesson": "Fictional hospital administrators protect patient privacy and use authorized staff for clinical decisions.",
    "question": "A visitor requests another patient's record. What should the receptionist do?",
    "options": [
      "Give it to them",
      "Refer to the authorized privacy process",
      "Post it publicly"
    ],
    "answer": 1,
    "feedback": "Protect confidentiality and refer to authorized personnel."
  },
  {
    "id": "justice",
    "title": "Court Evidence Review",
    "instructor": "NOVA",
    "lesson": "A fictional court reviews evidence impartially; allegations are not findings.",
    "question": "A report contains an unverified allegation. How should it be described?",
    "options": [
      "As proven guilt",
      "As a conviction",
      "As an allegation requiring evidence"
    ],
    "answer": 2,
    "feedback": "Separate allegations from verified findings."
  },
  {
    "id": "transport",
    "title": "Dispatch Challenge",
    "instructor": "JARVIS",
    "lesson": "Dispatch plans require confirmed capacity, route constraints and safe schedules.",
    "question": "A fictional vehicle has capacity for 8 pallets and the load has 10. What should dispatch do?",
    "options": [
      "Arrange appropriate capacity before dispatch",
      "Overload the vehicle",
      "Ignore the limit"
    ],
    "answer": 0,
    "feedback": "Match the load to authorized capacity."
  },
  {
    "id": "construction",
    "title": "Construction Project Lab",
    "instructor": "JARVIS",
    "lesson": "Project managers coordinate approved plans, qualified workers and safety reviews.",
    "question": "A construction plan changes unexpectedly. What should happen before work resumes?",
    "options": [
      "Skip the review",
      "Review and obtain necessary approvals",
      "Hide the change"
    ],
    "answer": 1,
    "feedback": "Review changes before implementation."
  },
  {
    "id": "music",
    "title": "Music Production Studio",
    "instructor": "NOVA",
    "lesson": "Music projects need original or appropriately licensed material and clear contributor agreements.",
    "question": "A song includes someone else's recording. What is needed before commercial release?",
    "options": [
      "Nothing",
      "Only a new filename",
      "Appropriate rights and contributor review"
    ],
    "answer": 2,
    "feedback": "Verify permissions and rights."
  },
  {
    "id": "robotics",
    "title": "Robotics Workshop",
    "instructor": "JARVIS",
    "lesson": "Robotics prototypes should be tested in controlled environments with an accessible stop control.",
    "question": "What comes before a robot operates near people?",
    "options": [
      "Controlled safety testing and approval",
      "Disable the stop control",
      "Increase speed without testing"
    ],
    "answer": 0,
    "feedback": "Test safely and preserve stop controls."
  },
  {
    "id": "agriculture",
    "title": "Urban Farm Challenge",
    "instructor": "NOVA",
    "lesson": "Fictional farm plans consider water, crop requirements and food safety.",
    "question": "Which record helps trace a crop batch?",
    "options": [
      "A random nickname",
      "A documented lot and harvest record",
      "An unrelated social post"
    ],
    "answer": 1,
    "feedback": "Traceability supports quality and safety."
  },
  {
    "id": "energy",
    "title": "Microgrid Steward",
    "instructor": "JARVIS",
    "lesson": "Energy management balances demand, available power and safety constraints.",
    "question": "Demand exceeds a fictional system's available capacity. What should the operator do?",
    "options": [
      "Ignore the limit",
      "Bypass protective devices",
      "Review demand and safe capacity with qualified staff"
    ],
    "answer": 2,
    "feedback": "Never bypass protective devices."
  },
  {
    "id": "sports",
    "title": "Coach and Team Manager",
    "instructor": "ARIA",
    "lesson": "Coaches plan accessible training, fair participation and recovery.",
    "question": "An athlete reports pain during practice. What should the coach do?",
    "options": [
      "Stop the activity and refer to appropriate help",
      "Demand that they continue",
      "Offer a guaranteed diagnosis"
    ],
    "answer": 0,
    "feedback": "Prioritize safety; qualified professionals handle medical decisions."
  },
  {
    "id": "storefront",
    "title": "Virtual Store Owner",
    "instructor": "ARIA",
    "lesson": "Retailers need clear prices, accurate stock information and honest customer service.",
    "question": "An item is unavailable. What should the store owner tell the customer?",
    "options": [
      "Promise delivery without evidence",
      "Explain availability honestly",
      "Mark it delivered"
    ],
    "answer": 1,
    "feedback": "Set truthful expectations."
  },
  {
    "id": "aviation",
    "title": "Airport Operations Desk",
    "instructor": "JARVIS",
    "lesson": "Airport operations depend on approved procedures and authorized staff.",
    "question": "A fictional equipment inspection is overdue. What should the trainee do?",
    "options": [
      "Operate anyway",
      "Edit the record",
      "Refer to authorized staff before operation"
    ],
    "answer": 2,
    "feedback": "Required inspections and authorization cannot be bypassed."
  },
  {
    "id": "space",
    "title": "Planetary Research Station",
    "instructor": "NOVA",
    "lesson": "Scientific exploration relies on reproducible observations and uncertainty reporting.",
    "question": "Two fictional readings disagree. What is the best next step?",
    "options": [
      "Check instruments and repeat observations",
      "Delete the inconvenient reading",
      "Claim certainty"
    ],
    "answer": 0,
    "feedback": "Investigate discrepancies and document results."
  }
]
export const LIFE_LESSONS=Object.freeze([...LITERACY_LESSONS,...extra,...industries].map(l=>Object.freeze({...l,options:Object.freeze([...l.options])})))
export function checkLifeAnswer(id,answer){
 const lesson=LIFE_LESSONS.find(l=>l.id===id)
 if(!lesson||!Number.isInteger(answer)||answer<0||answer>=lesson.options.length)throw Error('Invalid learning challenge')
 return {correct:lesson.answer===answer,feedback:lesson.feedback,lessonId:id,externalExecutionAllowed:false,cashValueMinor:0,credentialAwarded:false}
}
export function lifeLearningXp(ids){
 if(!Array.isArray(ids))throw Error('Invalid local learning progress')
 return LIFE_LESSONS.filter(l=>ids.includes('streetverse-life-'+l.id)).length*100
}
