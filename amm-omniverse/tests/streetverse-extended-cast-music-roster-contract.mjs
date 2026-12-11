import fs from 'node:fs'
import assert from 'node:assert/strict'

const music=fs.readFileSync(new URL('../src/data/ChicagoMusicLegacyMissionRegistry.ts',import.meta.url),'utf8')
const cast=fs.readFileSync(new URL('../src/game/characters/meetTheStubbsFamilyFriends.ts',import.meta.url),'utf8')
const playable=fs.readFileSync(new URL('../src/runtime/StreetVersePlayableCharactersRuntime.ts',import.meta.url),'utf8')
const star=fs.readFileSync(new URL('../src/components/StreetVerseCelebrityRapperMissions.tsx',import.meta.url),'utf8')
const encounter=fs.readFileSync(new URL('../src/components/StreetVerseStarMissionEncounterLayer.tsx',import.meta.url),'utf8')

const artists=[
 'Twista','Common','Lupe Fiasco','Da Brat','Shawnna','Crucial Conflict','Tink','Juice WRLD','King Von','Lil Durk',
 'Chief Keef','Chance the Rapper','G Herbo','Polo G','Do or Die','Psycho Drama','Saba','Noname','Vic Mensa','Rhymefest',
 'Bump J','Lil Bibby','King Louie','Lil Reese','Dreezy','Mick Jenkins','Katie Got Bandz','Sasha Go Hard','CupcakKe',
 'Rockie Fresh','Joey Purp','Kanye West','R. Kelly'
]
for(const name of artists)assert.ok(music.includes(`displayName:'${name}'`),`missing Chicago music artist: ${name}`)
assert.equal((music.match(/\{id:'[^']+',displayName:/g)||[]).length,artists.length,'Chicago music registry must preserve every protected artist entry')
assert.ok(star.includes('CHICAGO_MUSIC_LEGACY_ARTISTS.map'),'music registry must materialize into playable missions')
assert.ok(encounter.includes("missionId?.startsWith('chicago-music-legacy-')"),'legacy missions must have encounter navigation')

const namedCast=['BJ Stubbs','Marcus','Al B','Tatti','Brielle','Mike','Alphonso','Jasmine','Tae Monroe','Nikki','Tasha','Uncle Ray','J','Sarah','Messa','Pastor Kofi','Jacobie Stubbs','Isaiah Stubbs','Aniyah Stubbs','Benny']
for(const name of namedCast)assert.ok(cast.includes(`displayName:'${name}'`),`missing persistent cast member: ${name}`)
assert.ok(cast.includes('Array.from({length:10}'),'cast must preserve ten editable social creator slots')
for(const lane of ['Chicago Rap / Open Mic','Chicago Singer / Live Stage','Music Producer / Studio','DJ / Holo LIVE','Live Stream Creator','Acting / Holo Drama','Film / Video','Fashion / Design','Beauty / Style']){
 assert.ok(playable.includes(lane),`missing creator mission lane: ${lane}`)
}

console.log('streetverse extended cast + Chicago music roster contract OK')

for(const name of ['Alton Stubbs','LaTeasia Monroe','Kevon','Kenny Stubbs','Donce'])assert.ok(cast.includes("displayName:'"+name+"'"),'Missing priority cast: '+name)
assert.match(cast,/id:'marcus'[^\n]+roles:\['StreetVerse','Friend','Artist','Rapper'\]/)
assert.match(playable,/id:'marcus'[^\n]+missionLane:'Chicago Rap \/ Open Mic'/)
const ids=[...cast.matchAll(/\{id:'([^']+)',displayName:/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length)
assert.ok(!playable.includes('b.innerHTML='),'Editable character labels must not be interpreted as HTML')

const bridge=fs.readFileSync(new URL('../src/game/characters/meetTheStubbsMissionBridge.ts',import.meta.url),'utf8')
for(const name of ['Kim','Pretty Next Door','Mike','Alphonso','Jasmine'])assert.ok(cast.includes("displayName:'"+name+"'"))
for(const id of ['stubbs-marcus-open-mic','stubbs-alton-heir','stubbs-kevon-film','stubbs-lateasia-beauty'])assert.ok(bridge.includes(id))
assert.ok(bridge.includes('MEET_THE_STUBBS_FAMILY_FRIENDS.filter(c=>!CURATED_CHARACTER_IDS.has(c.id))'))

const district=fs.readFileSync(new URL('../src/components/MeetTheStubbsWorldDistrict.tsx',import.meta.url),'utf8')
assert.ok(district.includes('MEET_THE_STUBBS_FAMILY_FRIENDS.filter(c=>!BASE_NAMES.has(c.displayName))'))
assert.ok(district.includes("role:'Founder / CEO / StreetVerse'"))
assert.ok(district.includes("role:'Artist / Rapper'"))

const research=fs.readFileSync(new URL('../src/data/ChicagoArtistCareerResearch.ts',import.meta.url),'utf8')
const profiles=JSON.parse(research.slice(research.indexOf('>={')+2).trim())
const artistIds=[...music.matchAll(/\{id:'([^']+)',displayName:/g)].map(m=>m[1])
assert.deepEqual(Object.keys(profiles).sort(),artistIds.sort())
assert.equal(new Set(Object.values(profiles).map(p=>p.title)).size,33)
for(const p of Object.values(profiles)){assert.ok(p.source.startsWith('https://'));assert.equal(p.fictionalMission,true);assert.ok(p.fact&&p.objective)}
assert.ok(music.includes('CHICAGO_ARTIST_CAREER_RESEARCH[artist.id]'))

const prefs=fs.readFileSync(new URL('../src/data/StreetVerseArtistPreferences.ts',import.meta.url),'utf8')
for(const id of ['justice-suge-knight','justice-sean-combs'])assert.ok(prefs.includes(id))
assert.ok(star.includes('JUSTICE_ARTIST_MISSIONS.map'))
assert.ok(star.includes('MISSIONS.filter(m=>!hidden.includes(m.id))'))
assert.ok(star.includes('SKIP ARTIST'))
assert.ok(encounter.includes('isArtistMissionHidden(d.missionId)'))
assert.ok(encounter.includes('tryamm:streetverse-mission-cancel'))
