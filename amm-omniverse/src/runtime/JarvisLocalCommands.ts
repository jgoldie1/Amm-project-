export const destinations = [
  {command:'open engineering studio',name:'Live Engineering Studio',url:'/engineering-studio'},
  {command:'open holoverse',name:'HoloVerse Home',url:'/'},
  {command:'open hologpt',name:'HoloGPT via legacy shell',url:'/legacy?open=hologpt'},
  {command:'open streetverse',name:'StreetVerse Safe Mode',url:'/streetverse?safe=1'},
  {command:'open world builder',name:'StreetVerse Global Builder',url:'/streetverse/global-builder'},
  {command:'open stubbs ai',name:'Stubbs AI Business OS',url:'/business-os'},
  {command:'open aria',name:'ARIA',url:'/holohuman.html?mode=holographic'},
  {command:'open nova',name:'NOVA',url:'/holohuman.html?mode=holographic&guide=nova'},
  {command:'open holo lab',name:'Holo Lab',url:'/holo-lab'},
  {command:'open live',name:'HoloLIVE',url:'/live'},
  {command:'open reels',name:'HoloReels',url:'/reels'},
  {command:'open holo drama',name:'Holo Drama',url:'/holo-drama'},
  {command:'open business directory',name:'Business Directory',url:'/business'},
  {command:'open meet the stubbs',name:'Meet the Stubbs',url:'/streetverse/meet-the-stubbs'},
  {command:'open twin world',name:'StreetVerse Twin World',url:'/streetverse/twin-world'},
  {command:'open chicago atlas',name:'Chicago 77 Atlas',url:'/chicago77'},
  {command:'open xr',name:'HoloLab XR',url:'/xr'},
  {command:'open construct',name:'SECS Construct',url:'/secs-construct'},
] as const

export function resolveJarvisLocalCommand(text:string){
 const command=text.trim().toLowerCase().replace(/^jarvis[, ]+/, '').replace(/[.!?]+$/, '')
 return destinations.find(item=>item.command===command.replace(/^open (?:holographic )?(?:meta|holo) ?human$/, 'open aria'))
}
