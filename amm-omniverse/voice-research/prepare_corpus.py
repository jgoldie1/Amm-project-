"""Prepare a single consenting speaker's private Piper corpus. Standard library only."""
import argparse
import csv
import hashlib
import json
import re
import wave
from pathlib import Path
from datetime import datetime, timezone

TRACKS = {"african-american-english", "chicago-english", "southern-english",
          "african-diaspora", "modern-hebrew", "biblical-hebrew",
          "hebrew-diaspora", "hebrew-english-bilingual"}
ID = re.compile(r"[A-Za-z0-9_-]{1,80}\Z")
SHA = re.compile(r"[a-f0-9]{64}\Z")

def require(ok, message):
    if not ok:
        raise ValueError(message)

def identifier(value):
    return isinstance(value, str) and ID.fullmatch(value) is not None

def prepare(manifest, audio_dir, out):
    require(isinstance(manifest, dict), "Manifest must be an object")
    track = manifest.get("track")
    require(track in TRACKS, "Unknown collection")
    speaker = manifest.get("speaker_id")
    require(identifier(speaker), "Use pseudonymous speaker ID")
    language = manifest.get("language")
    require(isinstance(language, str) and re.fullmatch(r"[a-zA-Z]{2,8}(?:-[a-zA-Z0-9]{2,8}){0,4}", language), "Language required")
    grant = manifest.get("consent")
    require(isinstance(grant, dict), "Consent record required")
    require(grant.get("speaker_id") == speaker and grant.get("status") == "active"
            and grant.get("adult_reviewed") is True
            and grant.get("training_allowed") is True
            and grant.get("synthetic_speech_allowed") is True
            and identifier(grant.get("agreement_ref"))
            and grant.get("reviewed_by_operator") is True, "Active reviewed speaker agreement required")
    expiry = datetime.fromisoformat(grant["expires_at"].replace("Z", "+00:00"))
    require(expiry.tzinfo is not None and expiry > datetime.now(timezone.utc), "Consent expired or invalid")
    require(grant.get("commercial_allowed") in (True, False) and type(grant.get("commercial_allowed")) is bool, "Explicit commercial scope required")
    rows = manifest.get("clips")
    require(isinstance(rows, list) and 2 <= len(rows) <= 100000, "Provide 2–100000 clips")
    audio_dir = Path(audio_dir).resolve(strict=True)
    out = Path(out).resolve()
    require(not out.exists() and not out.is_relative_to(audio_dir), "Output must be a new directory outside audio source")
    seen_names, seen_hash, seen_text, sessions = set(), set(), set(), {}
    splits = {"train": [], "holdout": []}
    seconds = {"train": 0.0, "holdout": 0.0}
    for clip in rows:
        require(isinstance(clip, dict), "Invalid clip")
        name, session, split, text, digest = (clip.get(k) for k in ("file", "session_id", "split", "text", "sha256"))
        require(isinstance(name, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,80}\.wav", name), "Invalid WAV name")
        require(identifier(session) and split in splits, "Invalid session or split")
        require(isinstance(text, str) and 1 <= len(text.strip()) <= 500
                and not any(c in text for c in "\r\n|\x00")
                and not text.lstrip().startswith(("=", "+", "-", "@")), "Invalid transcript")
        require(clip.get("transcript_reviewed") is True and clip.get("speaker_id") == speaker, "Review transcript and speaker provenance")
        require(isinstance(digest, str) and SHA.fullmatch(digest), "SHA-256 required")
        require(name not in seen_names and digest not in seen_hash, "Duplicate clip")
        normalized = " ".join(text.split()).casefold()
        require(normalized not in seen_text, "Duplicate transcript; keep holdout independent")
        require(session not in sessions or sessions[session] == split, "Session leakage between splits")
        file = audio_dir / name
        require(not file.is_symlink() and file.is_file() and file.stat().st_size <= 2_000_000, "Invalid audio file")
        require(hashlib.sha256(file.read_bytes()).hexdigest() == digest, "Audio hash mismatch")
        with wave.open(str(file), "rb") as wav:
            require(wav.getnchannels() == 1 and wav.getsampwidth() == 2
                    and wav.getframerate() == 22050 and wav.getcomptype() == "NONE", "Require mono 16-bit PCM WAV at 22050 Hz")
            frames = wav.getnframes()
            duration = frames / 22050
            require(.5 <= duration <= 20, "Clip duration out of bounds")
            require(len(wav.readframes(frames)) == frames * 2, "Truncated WAV")
        seen_names.add(name); seen_hash.add(digest); seen_text.add(normalized); sessions[session] = split
        splits[split].append((name, text.strip()))
        seconds[split] += duration
    require(all(splits.values()), "Train and separate held-out recording session required")
    out.mkdir(mode=0o700, parents=False)
    for split, data in splits.items():
        with (out / (split + ".csv")).open("x", encoding="utf-8", newline="") as fp:
            csv.writer(fp, delimiter="|", lineterminator="\n", quoting=csv.QUOTE_NONE).writerows(data)
    report = {"track": track, "speaker_id": speaker, "language": language,
              "counts": {k: len(v) for k,v in splits.items()}, "seconds": seconds,
              "commercial_scope_operator_reported": grant["commercial_allowed"],
              "consent_independently_verified": False, "training_executed": False,
              "model_certified": False, "release_authorized": False}
    (out / "readiness.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--audio", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    try:
        manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
        result = prepare(manifest, args.audio, args.out)
        print(json.dumps(result, indent=2))
    except (ValueError, KeyError, TypeError, OSError, wave.Error) as e:
        parser.exit(2, "Dataset rejected: " + str(e) + "\n")
