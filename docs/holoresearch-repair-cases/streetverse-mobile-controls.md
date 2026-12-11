# Repair reference case: StreetVerse mobile controls
Status: branch browser and release gates passed; full CI, production and physical iPhone verification pending.
Incident: root-level LIVE TEST launcher intercepted Exit StreetVerse input at mobile viewport.
Evidence: Super VQuantum runs 48886605034 and 48887324192; latter timed out without precise stage.
Candidate changes: reserve navigation strip, move Exit outside status stacking context, reposition collapsed diagnostic launcher, instrument browser stages and increase overall test allowance.
Exact candidate revision: 7270d2a48623887caad1bd81d9e9642d3b530830.
Passing branch evidence: https://github.com/jgoldie1/Amm-project-/actions/runs/48889405958 and https://github.com/jgoldie1/Amm-project-/actions/runs/48889405807.
Do not infer physical device or production success from these runs. Do not automatically replay the CSS patch on unrelated failures. Retain previous failed attempts and require exact-revision verification before release.
