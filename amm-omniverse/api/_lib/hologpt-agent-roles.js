const roles = new Map([
  ['hologpt', {name:'HoloGPT', focus:'Answer and explain TRYAMM questions using available evidence.'}],
  ['stubbs', {name:'Stubbs AI', focus:'Break the objective into priorities, dependencies, decisions, and a work plan.'}],
  ['lyons', {name:'LyonsTec AI', focus:'Review engineering assumptions, isolate likely regressions, and specify tests and evidence. Distinguish repository evidence from hypotheses.'}],
  ['middleverse', {name:'MiddleVerse AI', focus:'Identify the right TRYAMM service or workstation and prepare an operations handoff with owners and next steps.'}],
  ['team', {name:'TRYAMM Team', focus:'Give one coordinated advisory response. Use Stubbs AI for priorities and dependencies, LyonsTec AI for engineering verification, and MiddleVerse AI for the operational handoff. End with the next concrete step. This is one model response with three perspectives.'}],
  ['guardian', {name:'Guardian Brain', focus:'Review authorization, evidence, privacy, and deployment risk. Give advice only.'}],
])

export function getHoloGptRole(id) {
  return roles.get(id)
}

export function routeHoloGptQuestion(question, role) {
  if (role === 'hologpt') return question
  const agent = getHoloGptRole(role)
  return `TRYAMM advisory role: ${agent.name}. ${agent.focus}
You are responding in HoloGPT. Never claim you executed, published, or verified a change without evidence.

USER OBJECTIVE:
${question}`
}
