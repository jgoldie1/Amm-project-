import {useEffect, useRef, useState} from 'react'
import type {CSSProperties} from 'react'
import {communityStories} from './streetVerseCommunityStories'
import {SERVICE_BRANCHES} from '../runtime/PublicServiceCareerRuntime'

type Decision = {
  prompt: string
  choices: [string, string]
  preferred: 0 | 1
  feedback: string
}

type Scenario = {
  title: string
  branch?: string
  context?: string
  resource?: string
  decisions: Decision[]
}

const scenarios: Scenario[] = [
  {
    branch: 'transit-safety',
    title: 'An Accessible Transfer',
    decisions: [
      {
        prompt: 'A rider arrives at the Taylor Street station and finds the elevator unavailable. They ask for help making their connection.',
        choices: ['Offer the stairs as the quickest route.', 'Ask what route works for them and check current step-free options.'],
        preferred: 1,
        feedback: 'Ask the rider what works for them and verify the accessible route before directing them.',
      },
      {
        prompt: 'You find a step-free route with a longer transfer. The rider asks whether the next connection will wait.',
        choices: ['Share the confirmed route and explain that the connection time is uncertain.', 'Promise the connection will wait.'],
        preferred: 0,
        feedback: 'Share confirmed information so the rider can decide how to proceed.',
      },
    ],
  },
  {
    branch: 'emergency-management',
    title: 'The Warming Center',
    decisions: [
      {
        prompt: 'During a simulated outage, two neighborhood centers show conflicting hours on a shared bulletin.',
        choices: ['Confirm hours and available space with the site coordinators.', 'Repost the older bulletin because it is already formatted.'],
        preferred: 0,
        feedback: 'Confirm availability with the people operating the centers before publishing an update.',
      },
      {
        prompt: 'Residents ask how to get there. One center has a verified step-free entrance and a nearby bus stop.',
        choices: ['Post the address alone.', 'Include the verified entrance and bus stop in the update.'],
        preferred: 1,
        feedback: 'Include access and transit details so residents can plan the trip.',
      },
    ],
  },
  {
    branch: 'county-sheriff-partner',
    title: 'Circle Park Welcome Desk',
    decisions: [
      {
        prompt: 'At a neighborhood event, two lines have formed at the welcome desk. A visitor says they cannot tell which line is for check-in.',
        choices: ['Ask the visitor what they need, then point out the right desk and tell the organizer about the confusing signs.', 'Point to the shortest line.'],
        preferred: 0,
        feedback: 'Confirm the visitor’s needs first and pass the recurring signage issue to the organizer.',
      },
      {
        prompt: 'The organizer asks what to write in the end-of-shift report.',
        choices: ['List each visitor by name.', 'Record where the confusion happened and suggest clearer signs.'],
        preferred: 1,
        feedback: 'Record the operational issue and the proposed improvement. Visitor names are unnecessary for this report.',
      },
    ],
  },
]

const characterScenarios: Scenario[] = communityStories.map((story, index) => {
  const preferred = index % 2 === 0 ? 0 : 1
  return {
    title: story.title,
    context: story.role + ' · ' + story.experience,
    resource: story.resource,
    decisions: [{
      prompt: story.prompt,
      choices: preferred === 0 ? [story.support, story.alternative] : [story.alternative, story.support],
      preferred,
      feedback: story.feedback,
    }],
  }
})

const button: CSSProperties = {
  minHeight: 48, padding: '8px 14px', border: '1px solid #8fddff', borderRadius: 10,
  background: '#15314a', color: '#fff', font: 'inherit', textAlign: 'left',
}

export default function StreetVerseServiceTraining({onClose}: {onClose: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [scenario, setScenario] = useState<Scenario>()
  const [answers, setAnswers] = useState<number[]>([])
  const decision = scenario?.decisions[answers.length]

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  useEffect(() => {
    heading.current?.focus()
  }, [scenario, answers.length])

  function choose(index: number) {
    // Apply a choice once even if the player activates the button twice.
    setAnswers(current => current.length === answers.length ? [...current, index] : current)
  }

  return <dialog ref={dialog} aria-labelledby="streetverse-training-title"
    onCancel={event => {event.preventDefault(); onClose()}}
    onKeyDown={event => event.stopPropagation()}
    style={{boxSizing: 'border-box', width: 'min(92vw, 520px)', maxHeight: '85dvh',
      padding: 20, borderRadius: 16, border: '1px solid #8fddff', color: '#fff',
      background: '#091827', font: '16px/1.45 system-ui'}}>
    <button type="button" onClick={onClose} style={button}>Back to StreetVerse</button>
    <h2 id="streetverse-training-title" ref={heading} tabIndex={-1}>
      {scenario ? (decision ? scenario.title : 'Mission debrief') : 'Community Service Training'}
    </h2>
    {!scenario && <>
      <p>Practice community support in fictional StreetVerse missions. These pilot exercises are for gameplay and discussion.</p>
      <div style={{display: 'grid', gap: 10}}>
        {scenarios.map(item => <button type="button" key={item.branch} style={button}
          onClick={() => setScenario(item)}>
          <strong>{item.title}</strong><br />
          {SERVICE_BRANCHES.find(branch => branch.id === item.branch)?.label}
        </button>)}
      </div>
    </>}
    {!scenario && <details style={{marginTop: 18}}>
      <summary style={{cursor: 'pointer', padding: '12px 0'}}>Character stories and support resources</summary>
      <div style={{display: 'grid', gap: 10}}>
        {characterScenarios.map(item => <button type="button" key={item.title} style={button}
          onClick={() => setScenario(item)}>
          <strong>{item.title}</strong><br />
          {item.context}
        </button>)}
      </div>
    </details>}
    {decision && <>
      {scenario?.context && <p>{scenario.context}</p>}
      <p>Decision {answers.length + 1} of {scenario?.decisions.length}</p>
      <p>{decision.prompt}</p>
      <div style={{display: 'grid', gap: 10}}>
        {decision.choices.map((choice, index) =>
          <button type="button" key={choice} style={button} onClick={() => choose(index)}>{choice}</button>)}
      </div>
    </>}
    {scenario && !decision && <>
      <p>{scenario.title} complete. {scenario.decisions.filter((item, index) =>
        item.preferred === answers[index]).length} of {scenario.decisions.length} preferred choices.</p>
      <ol>{scenario.decisions.map((item, index) => <li key={item.prompt}>
        <strong>{answers[index] === item.preferred ? 'Preferred choice' : 'Room to improve'}</strong>
        <div>{scenario.resource && answers[index] !== item.preferred && <strong>Preferred outcome. </strong>}{item.feedback}</div>
      </li>)}</ol>
      {scenario.resource && <p><strong>In-game resource</strong><br />{scenario.resource}</p>}
      <button type="button" style={button} onClick={() => {setScenario(undefined); setAnswers([])}}>
        Choose another mission
      </button>
    </>}
  </dialog>
}
