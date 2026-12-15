"""Run the fixed preview generator on an authorized Linux workstation."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

def verify(out):
    manifest = json.loads((out / "manifest.json").read_text())
    if manifest.get("schema") != "tryamm.blender.preview.v1" or manifest.get("productionAccepted") is not False:
        raise ValueError("Unexpected manifest")
    for name, limit in (("preview.png", 8*1024*1024), ("concept.blend", 64*1024*1024)):
        p = out / name
        if p.is_symlink() or not p.is_file() or not 0 < p.stat().st_size <= limit:
            raise ValueError("Invalid artifact")
        if hashlib.sha256(p.read_bytes()).hexdigest() != manifest["sha256"][name]:
            raise ValueError("Artifact digest mismatch")
    with (out / "preview.png").open("rb") as f:
        if f.read(8) != b"\x89PNG\r\n\x1a\n":
            raise ValueError("Invalid PNG signature")
    return manifest

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-parent", type=Path, required=True)
    parser.add_argument("--approve-local-render", action="store_true")
    args = parser.parse_args()
    if not args.approve_local_render:
        parser.error("Explicit local render approval required")
    blender = shutil.which("blender")
    if not blender:
        parser.error("Blender unavailable; no render started")
    parent = args.output_parent.resolve(strict=True)
    if not parent.is_dir():
        parser.error("Output parent must be an existing trusted directory")
    root = Path(tempfile.mkdtemp(prefix="tryamm-preview-", dir=parent))
    out = root / "artifacts"
    script = Path(__file__).resolve().with_name("blender_preview.py")
    print("Starting authorized local Blender render", flush=True)
    try:
        subprocess.run([blender,"--background","--factory-startup","--disable-autoexec","--threads","2","--python-exit-code","1","--python",str(script),"--",str(out)], check=True, timeout=180, cwd=root, stdin=subprocess.DEVNULL)
        verify(out)
        print(json.dumps({"status":"artifact_hashes_match","directory":str(out),"productionAccepted":False,"liveStream":False}))
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        print("Render or verification failed; partial artifacts are not accepted:",type(exc).__name__,file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())
