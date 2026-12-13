"""Original TRYAMM private voice orchestration and evaluation. No model weights bundled."""
import hashlib
import json
import math
import os
import re
import struct
import subprocess
import sys
import tempfile
import unicodedata
import wave
from datetime import datetime, timezone
from pathlib import Path

def require(ok, message):
    if not ok:
        raise ValueError(message)

def digest(path):
    h = hashlib.sha256()
    with Path(path).open("rb") as f:
        for block in iter(lambda: f.read(1048576), b""):
            h.update(block)
    return h.hexdigest()

def inspect_audio(path):
    path = Path(path)
    require(path.is_file() and not path.is_symlink() and 44 < path.stat().st_size <= 20_000_000, "Invalid audio artifact")
    with wave.open(str(path), "rb") as f:
        rate, frames = f.getframerate(), f.getnframes()
        require(f.getnchannels()==1 and f.getsampwidth()==2 and f.getcomptype()=="NONE" and 8000<=rate<=48000 and 0<frames<=180*rate, "Expected bounded mono PCM16")
        raw=f.readframes(frames)
        require(len(raw)==2*frames, "Truncated PCM")
    count=0; energy=0; clipped=0; peak=0; quiet=0
    for (value,) in struct.iter_unpack("<h",raw):
        a=abs(value); peak=max(peak,a); energy+=value*value; count+=1
        clipped+=int(a>=32760); quiet+=int(a<128)
    rms=math.sqrt(energy/count)/32768
    return {"seconds":frames/rate,"sample_rate":rate,"peak":peak/32768,"rms":rms,
            "clipped_fraction":clipped/count,"quiet_sample_fraction":quiet/count,
            "quality_flags":(["near-silent"] if rms<0.005 else [])+(["clipping"] if clipped/count>0.001 else []),
            "speech_detected":None,"pronunciation_verified":False}

def distance(a,b):
    row=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        nxt=[i]
        for j,y in enumerate(b,1):
            nxt.append(min(row[j]+1,nxt[-1]+1,row[j-1]+int(x!=y)))
        row=nxt
    return row[-1]

def transcript_metrics(reference,hypothesis):
    require(isinstance(reference,str) and isinstance(hypothesis,str) and max(len(reference),len(hypothesis))<=2000,"Bounded transcripts required")
    ref=" ".join(unicodedata.normalize("NFC",reference).split())
    hyp=" ".join(unicodedata.normalize("NFC",hypothesis).split())
    require(bool(ref),"Reference required")
    words=ref.split()
    return {"word_error_rate":distance(words,hyp.split())/len(words),
            "character_error_rate":distance(ref,hyp)/len(ref),
            "normalization":"NFC and whitespace only","cultural_quality_verified":False}

def review_model(record,model):
    require(isinstance(record,dict) and record.get("engine")=="piper" and record.get("scope")=="private-research" and record.get("status")=="active","Active private research review required")
    for key in ("license_reviewed","speaker_consent_reviewed","operator_reviewed"):
        require(record.get(key) is True,"Missing operator review")
    require(isinstance(record.get("review_ref"),str) and re.fullmatch(r"[A-Za-z0-9_-]{1,80}",record["review_ref"]),"Review reference required")
    expiry=datetime.fromisoformat(record["expires_at"].replace("Z","+00:00"))
    require(expiry.tzinfo is not None and expiry>datetime.now(timezone.utc),"Expired review")
    model=Path(model).absolute()
    config=Path(str(model)+".json")
    require(model.suffix==".onnx","Local ONNX artifact required")
    for path,key in ((model,"model_sha256"),(config,"config_sha256")):
        require(path.is_file() and not path.is_symlink(),"Local model and config required")
        require(isinstance(record.get(key),str) and re.fullmatch(r"[a-f0-9]{64}",record[key]) and digest(path)==record[key],"Artifact hash mismatch")
    return model,config

def piper_adapter(model,text_file,wav_path):
    # Execute only in an explicitly installed, pinned private environment.
    subprocess.run([sys.executable,"-m","piper_tts","-m",str(model),"-f",str(wav_path),"--input-file",str(text_file)],
                   cwd=wav_path.parent,check=True,timeout=120,stdin=subprocess.DEVNULL,
                   stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)

def private_preview(record,model,text,output,adapter=piper_adapter):
    model,_=review_model(record,model)
    require(isinstance(text,str) and 0<len(text.strip())<=2000 and "\x00" not in text,"Invalid script")
    output=Path(output).absolute()
    require(output.suffix==".wav" and not output.exists() and not output.is_symlink() and output.parent.is_dir(),"New local WAV required")
    with tempfile.TemporaryDirectory(dir=output.parent,prefix=".quantum-voice-") as tmp:
        temp=Path(tmp)
        script=temp/"script.txt"; script.write_text(text,encoding="utf-8")
        wav=temp/"output.wav"
        adapter(model,script,wav)
        report=inspect_audio(wav)
        require(not report["quality_flags"],"Audio quality preflight failed")
        os.chmod(wav,0o600)
        os.link(wav,output)
    return {"engine":"piper","audio_sha256":digest(output),"audio":report,
            "scope":"private-research","consent_independently_verified":False,
            "model_owned_by_tryamm_verified":False,"commercial_release_authorized":False}

if __name__=="__main__":
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    for arg in ("review","model","text","out"):
        parser.add_argument("--"+arg,required=True,type=Path)
    args=parser.parse_args()
    try:
        require(args.text.is_file() and args.text.stat().st_size<=16000,"Bounded local script required")
        print(json.dumps(private_preview(json.loads(args.review.read_text(encoding="utf-8")),
              args.model,args.text.read_text(encoding="utf-8"),args.out),indent=2))
    except (OSError,ValueError,KeyError,TypeError,wave.Error,subprocess.SubprocessError):
        parser.exit(2,"Private preview blocked. Review local artifacts, approvals and audio quality.\n")
