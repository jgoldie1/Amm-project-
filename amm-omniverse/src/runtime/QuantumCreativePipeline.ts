export const CREATIVE_TOOLS=[
 ['anidoodle','Illustration animation','candidate'],
 ['Excalidraw','Storyboards and diagrams','candidate'],
 ['Lottie','Interface animation','existing-dependency'],
 ['Real-ESRGAN','Image restoration','candidate'],
 ['Hallmark','Design refinement','candidate'],
 ['ComfyUI','Media generation workflows','candidate'],
 ['Blender MCP','3D production automation','candidate'],
 ['Remotion','Video composition','commercial-license-review'],
 ['papercraft','Paper-style animation','candidate'],
 ['mg-styles-15','Motion design','candidate'],
 ['rembg','Background removal','candidate'],
 ['unslop','Interface refinement','candidate'],
 ['Open Design','Design workspace','candidate'],
 ['Three.js','Interactive 3D','existing-dependency'],
 ['HyperFrames','Programmatic video','candidate']
] as const
export type CreativeScene={title:string;description:string;seconds:number;style:'diagram'|'cinematic'|'paper'}
export function compileCreativeStoryboard(input:{title:string;scenes:CreativeScene[]}){
 if(!input||typeof input.title!=='string'||!input.title.trim()||input.title.length>120||!Array.isArray(input.scenes)||input.scenes.length<1||input.scenes.length>12)throw Error('Invalid storyboard')
 let duration=0
 const scenes=input.scenes.map((s,index)=>{
  if(!s||typeof s.title!=='string'||!s.title.trim()||s.title.length>80||typeof s.description!=='string'||s.description.length>500||!Number.isInteger(s.seconds)||s.seconds<1||s.seconds>60||!['diagram','cinematic','paper'].includes(s.style))throw Error('Invalid scene')
  const start=duration;duration+=s.seconds
  return {id:'scene-'+(index+1),title:s.title.trim(),description:s.description.trim(),style:s.style,startSeconds:start,endSeconds:duration,seconds:s.seconds}
 })
 if(duration>300)throw Error('Storyboard duration exceeds preview budget')
 return {schema:'tryamm.creative-storyboard.v1',title:input.title.trim(),scenes,durationSeconds:duration,previewOnly:true,mediaGenerated:false,rightsVerified:false,externalExecutionAuthorized:false,publishAuthorized:false}
}
// All external tool enablement remains outside this browser preview.
export function creativeToolReview(){
 return CREATIVE_TOOLS.map(([name,purpose,state])=>({name,purpose,state,licenseVerified:false,securityVerified:false,executionAuthorized:false}))
}
