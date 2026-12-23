// Préférences propres à l'appareil, indépendantes de la sauvegarde de partie.
const prefKey='labyrinthe:preferences'
export const prefs={sound:true,haptic:true,fast:false,preview:true,aids:true,music:true}
try{
  const saved=JSON.parse(localStorage.getItem(prefKey))
  for(const key in prefs)if(typeof saved?.[key]==='boolean')prefs[key]=saved[key]
}catch{}
export function toggle(key){
  if(!Object.hasOwn(prefs,key))return
  prefs[key]=!prefs[key]
  try{localStorage.setItem(prefKey,JSON.stringify(prefs))}catch{}
}
let audio,background,world=0
const samples=new Map()
const trackURL=key=>'assets/'+key+'.mp3'
function sample(key){
  if(!samples.has(key)){
    const pending=fetch(trackURL(key)).then(r=>r.arrayBuffer()).then(buf=>audio.decodeAudioData(buf))
    samples.set(key,pending)
    pending.catch(()=>samples.delete(key))
  }
  return samples.get(key)
}
function playSample(key,volume,rate=1,loop=false){
  const source=audio.createBufferSource(),gain=audio.createGain()
  source.loop=loop
  source.playbackRate.value=rate
  gain.gain.value=volume
  source.connect(gain).connect(audio.destination)
  sample(key).then(buf=>{
    if(document.hidden||(loop?background!==source:!prefs.sound))return
    source.buffer=buf
    source.start()
  }).catch(()=>{if(source===background)background=null})
  return source
}
export function music(active,theme=0){
  if(background&&(!active||!prefs.music||world!==theme||document.hidden)){
    if(background.buffer)background.stop()
    background=null
  }
  world=theme
  if(active&&audio&&prefs.music&&!document.hidden&&!background)background=playSample('music'+world,.24,1,true)
}
export function unlockSound(){
  if(!prefs.sound&&!prefs.music)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
}
const cues={
  tap:[[540,710,.07]],
  turn:[[320,490,.09],[500,640,.07,.045]],
  push:[[125,65,.28],[230,75,.12,.27]],
  step:[[240,110,.09]],
  found:[[659,659,.19],[831,831,.19,.085],[988,988,.22,.17],[1319,1319,.4,.26]],
  win:[[523,523,.24],[659,659,.24,.14],[784,784,.25,.28],[1047,1047,.6,.42],[1319,1319,.45,.54]]
}
export function cue(name,human=true){
  if(document.hidden)return
  if(human&&prefs.haptic&&navigator.vibrate){
    const pulse={turn:9,push:22,found:[18,50,35],win:[30,70,30,70,70]}[name]
    if(pulse)navigator.vibrate(pulse)
  }
  if(!prefs.sound||audio?.state!=='running')return
  const volume=human ? .45 : .22
  if(name==='push'){
    playSample(world===4?'rush':'stone',volume,[1.58,1.8,2.1,1.3,1.4][world])
    if(world)playSample(['','clack','loot','rush','stone'][world],volume*.5,[1,.92,1.8,1.24,2][world])
  }
  if(name==='step')playSample('foot',volume,[1.1,.95,1.32,.82,1.18][world])
  if(name==='turn')playSample('clack',volume)
  if(name==='found')playSample('loot',volume)
  for(const [from,to,length,delay=0] of cues[name]){
    const note=audio.createOscillator(),gain=audio.createGain()
    const start=audio.currentTime+delay
    note.type=from===to?'sine':'triangle'
    note.frequency.setValueAtTime(from,start)
    note.frequency.exponentialRampToValueAtTime(to,start+length)
    gain.gain.setValueAtTime(.0001,start)
    gain.gain.exponentialRampToValueAtTime(human ? .095 : .037,start+.009)
    gain.gain.exponentialRampToValueAtTime(.0001,start+length)
    note.connect(gain).connect(audio.destination)
    note.start(start)
    note.stop(start+length)
  }
}
