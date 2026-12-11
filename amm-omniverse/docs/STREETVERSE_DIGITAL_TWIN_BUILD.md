# StreetVerse digital twin — build and acceptance contract

Status: engineering scope, not certified geographic reconstruction. The existing synthetic preview remains separately labeled.

## Geographic pipeline
- Chicago official building footprints: https://data.cityofchicago.org/d/hz9b-7nh8 ; street centerlines: https://data.cityofchicago.org/d/6imu-meau . Verify dataset terms, schema, vintage, coordinate reference system and attribution before import.
- USGS 3DEP elevation and lidar: https://www.usgs.gov/3d-elevation-program . Public-domain data; verify coverage and acquisition date.
- OpenStreetMap as optional independently attributed ODbL source: https://www.openstreetmap.org/copyright . Keep provenance and comply with database obligations.
- No Google Street View scraping or derived mesh extraction. Use authorized original photography and licensed photogrammetry only.
- GIS import -> projected meter coordinates -> road and sidewalk topology -> footprints and measured/estimated height tags -> Blender/Three.js GLB tiles -> collision and pedestrian graph -> existing mobile runtime. Separate estimates from measurements. No private residential floor plans.
- Start Circle Park / Taylor-Laflin, ABLA Village/New Homes, Roosevelt, Taylor, UIC East/West, Little Italy, Pilsen; extend to West Side and Chicago. Preserve current player controls and mission events. Use public exterior references and fictional interiors.
- Gate: source/date/CRS recorded, measured control-point error reported, road connectivity and sidewalks checked, no impassable spawn or inaccessible mission markers, GLB hashes, mobile memory/frame-time budgets, actual iPhone playtest and founder visual acceptance. Never infer release from a synthetic test.

## Parallel worlds and missions
- Tampa Riverwalk, Beauty House, Ybor, Channelside; Detroit; Cleburne logistics and creator district; Greenville/Jacobie campus.
- Kevon Shot It: fictional fulfillment-center shift inspired by founder-reported Amazon employment, safety induction, sorting/packing, inventory, dispatch, fictional earnings, camera equipment, first client, music video, film studio. No Amazon endorsement, real employment claims or actual payouts. Website/portfolio, contact and game entry, consent-gated avatar, verified domain and booking before launch.
- Jacobie: retain domain, campus, ministry, supervised debates and opt-in personal holographic character. Youth privacy and moderation required.
- Chicago: preserve 33 artist legacy IDs, individual fictional career arcs grounded in verified public career facts where appropriate; never fabricate real artists' actions or imply label affiliation. All American Records as optional fictional in-game career path; rights clearance before likeness/music use. Original soundstage lot, dance show (brand permission separately checked), 64-track studio, film and creator missions.
- Preserve crime/action, civic due process, emergency response, de-escalation, disability inclusion, fictional mental-health support training and supervised opt-in peer support. No diagnosis or health-based criminality score. Decision Grid/Mycelium stores fictional choices and consequences, not sensitive real-world health disclosures.
- Super VQuantum: preserve existing city and character acceptance, test distinct artist chapters, mission navigation, save/reload and consequences, mobile controls, privacy, real vs game rewards separation. Production publishing remains disabled until independently verified.

## This branch
Adds Cleburne to the synthetic preview registry, queue, loader, selectors and browser/geometry tests. Does not yet import geographic source data, build new realistic GLBs, implement missions, publish websites, or certify the live game.

## Independent source acquisition
- Current Chicago footprints: https://data.cityofchicago.org/d/hz9b-7nh8 ; API catalog https://dev.socrata.com/foundry/data.cityofchicago.org/syp8-uezg . Confirm geometry and dataset vintage before using a downloaded GeoJSON.
- Overture alternative: https://docs.overturemaps.org/getting-data/overturemaps-py/ ; https://docs.overturemaps.org/attribution/ . Buildings and transportation have ODbL obligations; retain notices and separate source database from proprietary gameplay.
- USGS Chicago Cook County 2017 lidar reference: https://www.usgs.gov/media/images/geiger-mode-lidar-over-chicago-il . Verify current coverage before comparing heights.
- Acquisition workflow: download a bounded tile with the provider's documented export/CLI, record release/date, source and license, then run `node scripts/import-geoclone-footprints.mjs input.geojson review-output "provider + dataset + release" YYYY-MM-DD longitude latitude` from amm-omniverse. Input is limited to 25 MiB, local radius to 1.5 km; output carries source hash and no publication authority. Do not commit raw third-party data until terms are reviewed. The importer is not a live download or GLB generation.
