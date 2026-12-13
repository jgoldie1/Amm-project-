import json, math, sys
def inspect(d):
    errors=[]
    roads=d.get("roads",[])
    buildings=d.get("buildings",[])
    ids=set()
    def valid(b,keys):
        return all(type(b.get(k)) in (int,float) and math.isfinite(b[k]) for k in keys) and all(b[k]>0 for k in keys if k in ("width","depth","height"))
    def overlap(a,b):
        return abs(a["x"]-b["x"])*2<a["width"]+b["width"] and abs(a["z"]-b["z"])*2<a["depth"]+b["depth"]
    good=[]
    for r in roads:
        if not valid(r,("x","z","width","depth")): errors.append("invalid road")
    for b in buildings:
        i=b.get("id")
        if not isinstance(i,str) or not i or i in ids: errors.append("invalid or duplicate building id")
        ids.add(i)
        if not valid(b,("x","z","width","depth","height")):
            errors.append("invalid building geometry")
            continue
        for other in good:
            if overlap(b,other): errors.append("building overlap: "+str(i))
        for r in roads:
            if valid(r,("x","z","width","depth")) and overlap(b,r): errors.append("road overlap: "+str(i))
        good.append(b)
    if not roads or not buildings: errors.append("empty district")
    spawn=d.get("spawn",{})
    if not valid(spawn,("x","y","z")): errors.append("invalid spawn")
    return {"districtId":d.get("districtId"),"roads":len(roads),"buildings":len(buildings),"geometryErrors":errors,"geometryValid":not errors,"runtimeVerified":False,"publishApproved":False,"blockers":["runtime navigation and interaction evidence required","independent security and publication approval required"]}
if __name__=="__main__":
    with open(sys.argv[1]) as f: report=inspect(json.load(f))
    print(json.dumps(report,indent=2))
    sys.exit(bool(report["geometryErrors"]))
