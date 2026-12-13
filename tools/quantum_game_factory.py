"""TRYAMM game blueprint compiler; no runtime or deployment authority."""
import hashlib
import json
import random
GENRES={
 "open_world":("hospital","police","university","business","residential"),
 "sports":("arena","training","medical"),
 "medical":("hospital","clinic","training"),
 "education":("university","library","classroom"),
 "transport":("depot","station","garage"),
 "entertainment":("stage","studio","business"),
 "historical":("museum","archive","residential"),
 "business":("business","warehouse","office"),
 "cybersecurity":("training","lab","office"),
 "adventure":("camp","park","checkpoint"),
 "space":("habitat","lab","station"),
 "faith":("classroom","museum","community")
}
def compile_game(genre,seed,blocks=4):
    if genre not in GENRES or type(seed) is not int or type(blocks) is not int or not 2<=blocks<=16:
        raise ValueError("invalid bounded game specification")
    rng=random.Random(seed)
    roads=[]
    for i in range(blocks+1):
        p=i*80
        roads.extend([dict(x=p,z=blocks*40,width=12,depth=blocks*80+12),dict(x=blocks*40,z=p,width=blocks*80+12,depth=12)])
    buildings=[]; characters=[]; missions=[]
    for x in range(blocks):
        for z in range(blocks):
            i=x*blocks+z
            kind=GENRES[genre][i%len(GENRES[genre])]
            ident=f"building-{i}"
            px=x*80+40; pz=z*80+40
            buildings.append(dict(id=ident,kind=kind,x=px,z=pz,width=40,depth=40,height=rng.randint(8,24),entrance={"x":px,"z":pz-20},interiorBlueprint={"rooms":["reception","activity","service"]}))
            characters.append(dict(id=f"npc-{i}",home=ident,role=kind+" attendant",schedule=["arrive","work","depart"]))
            missions.append(dict(id=f"mission-{i}",target=ident,steps=["approach","enter","interact","exit"],reward=10))
    result=dict(schemaVersion=1,districtId=f"{genre}-{seed}",genre=genre,seed=seed,roads=roads,buildings=buildings,characters=characters,missions=missions,spawn={"x":0,"y":1.7,"z":0},runtimeVerified=False,publishApproved=False)
    result["blueprintSha256"]=hashlib.sha256(json.dumps(result,sort_keys=True,separators=(",",":")).encode()).hexdigest()
    return result
if __name__=="__main__":
    import argparse
    p=argparse.ArgumentParser()
    p.add_argument("genre",choices=GENRES)
    p.add_argument("--seed",type=int,default=1)
    p.add_argument("--blocks",type=int,default=4)
    a=p.parse_args()
    print(json.dumps(compile_game(a.genre,a.seed,a.blocks),indent=2))
