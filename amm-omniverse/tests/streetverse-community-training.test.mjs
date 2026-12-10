import assert from 'node:assert/strict'
import test from 'node:test'
import {communityStories} from '../src/components/streetVerseCommunityStories.ts'

test('every requested experience has its own character role and support resource', () => {
  const experiences = [
    'Autism', 'Down syndrome', 'Schizophrenia', 'Bipolar disorder', 'PTSD',
    'Depression', 'Dementia', 'Intellectual disability', 'Stroke recovery',
    'Physical disability', 'Homelessness', 'Addiction recovery',
  ]
  assert.deepEqual(communityStories.map(story => story.experience).sort(), experiences.sort())
  assert.equal(new Set(communityStories.map(story => story.title)).size, experiences.length)

  for (const story of communityStories) {
    const [character, role] = story.role.split(' · ')
    assert.ok(character && role && role !== story.experience, story.title)
    assert.ok(story.prompt.includes(character), story.title)
    assert.ok(story.resource.includes(' · '), story.title)
    assert.notEqual(story.support, story.alternative, story.title)
  }
})
