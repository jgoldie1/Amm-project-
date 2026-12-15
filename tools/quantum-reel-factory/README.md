# TRYAMM Quantum Reel Factory
Product backlog #962; draft PR #963. Original application-layer modules, not a claim of exclusive ownership of underlying models.

## Technology inventory
| Module | Status |
|---|---|
| Quantum Reel Timeline Director | Prototype implemented in planner.mjs |
| Quantum Render Budget Guardian | Estimate and offline-only generation policy implemented |
| Quantum Free Import Gateway | Manual import queue and manifest bridge implemented |
| Quantum Local Media Assembly | FFmpeg MP4 assembly prototype; imported images, video, music, visible disclosure, input limits and atomic output |
| Quantum Likeness Guardian | Manual declaration gates only; independent verification pending |
| VQuantum Video Regression | Planner and pipeline Node test files added; nine local repaired-renderer smoke assertions passed; CI pending |
| Quantum Influencer Studio / Character Factory | Offline mobile-friendly shot editor available in director.html; persistent identity pending |
| Quantum Motion Director / Dance Sync / Wardrobe | Model and animation integrations pending |
| Quantum Cinematic Engine / Music Video Director | Shot planner foundation; camera controls and beat sync pending |
| Quantum Reel Publisher | Visible AI disclosure added to rendered frames; platform compliance and publishing pending |
| Aniyah Studio / HoloHuman / StreetVerse connectors | Pending |

## Offline workflow
Requires Node.js and a local FFmpeg executable with libx264, AAC, drawtext and fonts, plus ffprobe. Use trusted local media files only; CLI is not a server upload endpoint. No provider API calls or automatic publication. Run:
```sh
node --test tools/quantum-reel-factory/*.test.mjs
node tools/quantum-reel-factory/render.mjs project.json output.mp4
```
Example project (use paths relative to current working directory):
```json
{"rightsReviewed":true,"fictionalAdultReviewed":true,"disclosure":"AI-generated fictional performer","shots":[{"kind":"image","file":"portrait.png","seconds":10},{"kind":"video","file":"dance.mp4","seconds":10}],"music":"original-track.wav"}
```
Use up to 300 seconds; individual shots 1–30 seconds. Short videos and music loop; stills hold. Output 720x1280 H264/AAC. Existing output is not overwritten. Manual declarations are not verified evidence. Visible disclosure is burned into the output and recorded in metadata; platform-specific disclosure remains required. No actual image/video synthesis or beat alignment yet.

## Ownership and commercial gates
TRYAMM's original orchestration, UX, presets and integration code are the intended owned layer. Repository is public; verify existing repository licensing, rights and IP strategy before commercial release. FFmpeg, Blender, Wan, LTX-Video and ComfyUI are independent third-party projects, not TRYAMM property. Review exact versions, model weights, dependencies, licenses, attribution and commercial restrictions before integration or redistribution. GPU compute is not free by default. No network adapter activation, payment or deployment without separate authorization and testing. Free provider imports must respect watermark, terms and commercial rights; never bypass access restrictions.

Next: browser/device acceptance, full-length test of hardened renderer, isolated untrusted-media ingestion, licensed model adapters, beat alignment, StreetVerse connectors and release acceptance.

## Video Director (offline manifest UI)
Serve this directory from a local static HTTP server (e.g. `python3 -m http.server 8000 --bind 127.0.0.1` from this directory), then open `http://127.0.0.1:8000/director.html`. Import media, preview and arrange shots, repeat to target duration, review rights and download project.json. Copy source files into the local renderer working directory with original filenames. This UI does not upload or render media. The renderer runs separately on the local Node/FFmpeg computer. The new renderer limits individual inputs to 100 MiB, restricts input formats and protocols, uses a five-minute subprocess deadline, probes the completed MP4 and publishes it with a no-overwrite hard link. Trusted files only: this is not a sandbox for adversarial uploads. No commercial launch or model calls are authorized. GitHub commits can automatically trigger Vercel previews even without manual deployment.


## Quantum Beat Synchronizer — manual tempo cue planner
`beat-sync.mjs` creates frame-accurate edit markers at 30 FPS from manually supplied BPM, first-beat offset and beats per cut. CSV export is supported. Example: `buildBeatCueSheet({bpm:120,duration:300,beatsPerCut:16})` gives 8-second intervals and exactly 9000 total frames. This is a cue sheet, not automatic audio detection or frame-accurate renderer integration; the current renderer uses whole-second shots. Do not treat the cue sheet as a render manifest.

### Regression evidence (2026-12-15)
Local hardened renderer copy successfully rendered 10 synthetic 30-second shots (still/video plus synthetic tone). FFprobe measured video and audio each at 300.000000 seconds, H264/AAC, 720x1280, 3374984 bytes. No paid provider calls. Fifteen inline beat planner assertions passed before commit; persistent tests included; full repository CI and browser acceptance remain outstanding. No production promotion.
