"""Offline, fail-closed provenance inventory check. No legal ownership attestation."""
import json
import re
import sys
from pathlib import Path

def validate(records):
    if not isinstance(records,list) or not records or len(records)>10000:
        return ["Inventory must contain 1–10000 records"]
    errors=[]
    seen=set()
    for i,r in enumerate(records):
        if not isinstance(r,dict):
            errors.append(f"Record {i}: invalid object")
            continue
        name=r.get("component")
        if not isinstance(name,str) or not name.strip() or name in seen:
            errors.append(f"Record {i}: missing or duplicate component")
        else:
            seen.add(name)
        for key in ("source","revision","rightsHolder","licenseOrContract","reviewer","evidence","distributionObligations"):
            v=r.get(key)
            if not isinstance(v,str) or not v.strip() or v.strip().lower() in ("unknown","pending","none","unverified","tbd"):
                errors.append(f"Record {i}: unresolved {key}")
        if r.get("classification") not in ("original","third-party","mixed"):
            errors.append(f"Record {i}: invalid classification")
        if r.get("reviewStatus")!="approved":
            errors.append(f"Record {i}: review not approved")
        if r.get("classification") in ("third-party","mixed") and r.get("exclusiveOwnershipClaim") is not False:
            errors.append(f"Record {i}: third-party exclusive ownership claim prohibited")
        if r.get("assetRightsReviewed") is not True:
            errors.append(f"Record {i}: asset rights unresolved")
    return errors

def main():
    if len(sys.argv)!=2:
        print("Usage: python provenance_gate.py inventory.json",file=sys.stderr)
        return 2
    try:
        p=Path(sys.argv[1])
        if p.stat().st_size>2*1024*1024:
            raise ValueError("Inventory too large")
        errors=validate(json.loads(p.read_text(encoding="utf-8")))
    except (OSError,ValueError):
        print("Invalid or inaccessible inventory",file=sys.stderr)
        return 2
    print(json.dumps({"recordCheckPassed":not errors,"errors":errors,"legalOwnershipVerified":False,"deploymentAuthorized":False}))
    return int(bool(errors))
if __name__=="__main__":
    sys.exit(main())
