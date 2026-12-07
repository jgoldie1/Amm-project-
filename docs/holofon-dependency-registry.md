# HoloFon dependency registry

Keep TRYAMM original source private. Use upstream packages with pinned versions and lockfiles after review; do not fork or install automatically. Preserve licenses and notices.

| Upstream | Purpose | Stage |
| --- | --- | --- |
| https://github.com/livekit/livekit | Multi-party media server | Evaluate existing deployment first |
| https://github.com/livekit/client-sdk-js | Browser audio/video | Integration |
| https://github.com/livekit/node-sdks | Server-side room tokens | Integration |
| https://github.com/coturn/coturn | TURN relay for restrictive networks | Network testing |
| https://github.com/mrdoob/three.js | Spatial scene rendering | Phase 2 |
| https://github.com/google-ai-edge/mediapipe | Pose and face tracking | Phase 2 |
| https://github.com/immersive-web/webxr-samples | AR/VR reference examples | Phase 2 |
| https://github.com/KhronosGroup/glTF-Sample-Viewer | Model validation reference | Phase 2 |
| https://github.com/microsoft/playwright | Browser acceptance | Phase 1 |

Do not treat dependencies as TRYAMM-owned inventions. No credentials, biometric captures or private media in Git. Review dependency licenses, vulnerabilities and transitive dependencies before adoption. Use HTTPS and authenticated short-lived room authorization. Verify two-way media on independent networks before claiming calls work. The current isolated signaling pilot is not production-ready and is not yet registered in server.js. Keep paid services disabled until approved. True volumetric capture and physical holographic projection require separately validated hardware and software.
