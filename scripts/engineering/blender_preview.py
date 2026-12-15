"""Operator-run Blender preview; no network, no arbitrary input scripts.
Run: blender --background --factory-startup --disable-autoexec --python scripts/engineering/blender_preview.py -- /absolute/new/output-directory
"""
import bpy
import sys
import json
import hashlib
from pathlib import Path
args=sys.argv[sys.argv.index("--")+1:]
if len(args)!=1:
    raise SystemExit("Provide one new output directory")
out=Path(args[0]).resolve()
out.mkdir(parents=False,exist_ok=False)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
def cube(name,location,scale):
    bpy.ops.mesh.primitive_cube_add(size=1,location=location)
    ob=bpy.context.object
    ob.name=name
    ob.dimensions=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return ob
cube("Ground",(0,0,-0.2),(30,30,0.4))
for i in range(6):
    h=3+i%3*2
    cube("Concept building "+str(i),((i%3-1)*8,(-1 if i<3 else 1)*7,h/2),(5,5,h))
cube("Road",(0,0,0.02),(30,4,0.05))
scene=bpy.context.scene
bpy.ops.object.camera_add(location=(28,-32,25))
camera=bpy.context.object
from mathutils import Vector
camera.rotation_euler=(Vector((0,0,2))-camera.location).to_track_quat('-Z','Y').to_euler()
scene.camera=camera
camera.data.type='ORTHO'
camera.data.ortho_scale=43
scene.render.engine='BLENDER_WORKBENCH'
scene.render.resolution_x=640
scene.render.resolution_y=480
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(out/'preview.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'concept.blend'))
files={name:hashlib.sha256((out/name).read_bytes()).hexdigest() for name in ('preview.png','concept.blend')}
(out/'manifest.json').write_text(json.dumps({'schema':'tryamm.blender.preview.v1','kind':'original conceptual geometry','buildings':6,'sha256':files,'productionAccepted':False},indent=2))
print("TRYAMM preview artifacts saved",flush=True)
