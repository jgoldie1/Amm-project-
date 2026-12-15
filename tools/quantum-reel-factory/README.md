# TRYAMM Quantum Reel Factory
Product backlog #962; draft PR #963. Original application-layer modules, not a claim of exclusive ownership of underlying models.

## Technology inventory
| Module | Status |
|---|---|
| Quantum Reel Timeline Director | Prototype implemented in planner.mjs |
| Quantum Render Budget Guardian | Estimate and offline-only generation policy implemented |
| Quantum Free Import Gateway | Manual import queue and manifest bridge implemented |
| Quantum Local Media Assembly | FFmpeg MP4 assembly prototype; imported images, video, music |
| Quantum Likeness Guardian | Manual declaration gates only; independent verification pending |
| VQuantum Video Regression | Planner and pipeline Node test files added; CI pending |
| Quantum Influencer Studio / Character Factory | Persistent identity and character editor pending |
| Quantum Motion Director / Dance Sync / Wardrobe | Model and animation integrations pending |
| Quantum Cinematic Engine / Music Video Director | Shot planner foundation; camera controls and beat sync pending |
| Quantum Reel Publisher | Platform compliance, visible disclosure and publishing pending |
| Aniyah Studio / HoloHuman / StreetVerse connectors | Pending |

## Offline workflow
Requires Node.js and a local FFmpeg executable with libx264 and AAC support. Use trusted local media files only; CLI is not a server upload endpoint. No provider API calls or automatic publication. Run:
```sh
node --test tools/quantum-reel-factory/*.test.mjs
node tools/quantum-reel-factory/render.mjs project.json output.mp4
```
Example project (use paths relative to current working directory):
```json
{"rightsReviewed":true,"fictionalAdultReviewed":true,"disclosure":"AI-generated fictional performer","shots":[{"kind":"image","file":"portrait.png","seconds":10},{"kind":"video","file":"dance.mp4","seconds":10}],"music":"original-track.wav"}
```
Use up to 300 seconds; individual shots 1–30 seconds. Short videos and music loop; stills hold. Output 720x1280 H264/AAC. Existing output is not overwritten. Manual declarations are not verified evidence. Disclosure is metadata only; add a visible label and platform-specific disclosure before public release. No actual image/video synthesis or beat alignment yet.

## Ownership and commercial gates
TRYAMM's original orchestration, UX, presets and integration code are the intended owned layer. Repository is public; verify existing repository licensing, rights and IP strategy before commercial release. FFmpeg, Blender, Wan, LTX-Video and ComfyUI are independent third-party projects, not TRYAMM property. Review exact versions, model weights, dependencies, licenses, attribution and commercial restrictions before integration or redistribution. GPU compute is not free by default. No network adapter activation, payment or deployment without separate authorization and testing. Free provider imports must respect watermark, terms and commercial rights; never bypass access restrictions.

Next: trusted media ingestion, resource quotas, visible disclosure, browser-accessible editor, actual full-length integration test, licensed model adapters, audio beat alignment and release acceptance.