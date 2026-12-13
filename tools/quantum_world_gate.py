import json, hashlib, pathlib, sys, re
# Fail-closed evidence gate. This validates evidence structure, not its authenticity.
REQUIRED = {"city","hospital","police","university","business","character"}
CHECKS = {"navigation","collision","render","interaction","accessibility"}
SECURITY = {"source_scan","dependency_scan","secret_scan","rls","api_health","tls","backup_restore","qocb_integrity","payment_reconciliation","agent_permissions","performance","button_regression"}
def validate(data, root, revision):
    errors=[]
    def need(ok,msg):
        if not ok: errors.append(msg)
    need(bool(re.fullmatch(r"[0-9a-f]{40}",revision)), "invalid revision")
    need(data.get("revision")==revision,"revision mismatch")
    seen=set()
    ids=set()
    def evidence(item):
        try:
            p=(root/item["path"]).resolve()
            if not p.is_relative_to(root.resolve()) or not p.is_file(): return False
            return hashlib.sha256(p.read_bytes()).hexdigest()==item["sha256"]
        except (KeyError,TypeError,OSError): return False
    for asset in data.get("assets",[]):
        ident=asset.get("id")
        need(isinstance(ident,str) and bool(ident) and ident not in ids,"missing or duplicate asset id")
        ids.add(ident)
        seen.add(asset.get("kind"))
        need(evidence(asset.get("artifact",{})),f"{ident}: missing or invalid asset")
        need(evidence(asset.get("screenshot",{})),f"{ident}: missing screenshot")
        for check in CHECKS:
            result=asset.get("checks",{}).get(check,{})
            need(result.get("passed") is True and evidence(result),f"{ident}: {check} not evidenced")
    need(REQUIRED <= seen,"missing required world categories")
    for check in SECURITY:
        result=data.get("security",{}).get(check,{})
        need(result.get("passed") is True and evidence(result),f"security: {check} not evidenced")
    need(data.get("security",{}).get("button_regression",{}).get("unique_controls",0)>=1000,"fewer than 1000 unique controls")
    return errors
if __name__=="__main__":
    if len(sys.argv)!=4: sys.exit("usage: quantum_world_gate.py manifest.json evidence_root revision")
    try:
        errors=validate(json.loads(pathlib.Path(sys.argv[1]).read_text()),pathlib.Path(sys.argv[2]),sys.argv[3])
    except (OSError,ValueError,TypeError,AttributeError) as exc:
        sys.exit(f"BLOCKED: {exc}")
    print(json.dumps({"status":"BLOCKED" if errors else "EVIDENCE_STRUCTURE_VALID","errors":errors,"publication_authorized":False},indent=2))
    sys.exit(bool(errors))
