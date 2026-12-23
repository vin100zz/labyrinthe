import {lanes, row, col, homes, paths, coord, laneName, prizes} from './engine.mjs'
import {cue,prefs} from './feedback.mjs'
import {insert,targets,goals,skin} from './engine.mjs'

const canvas=document.querySelector('#tiles'), ctx=canvas.getContext('2d')
const tray=document.querySelector('#spare'), trayCtx=tray.getContext('2d')
const controls=document.querySelector('#targets')
const C=100, pad=48, side=796, ink='#14244d'
export const paints=['#68ed40','#ff4b32','#ffce21','#35b6ff']
let colors=paints,avatarIndex=0
const x=i=>pad+C*(col(i)+.5), y=i=>pad+C*(row(i)+.5)
const mix=(a,b,t)=>a+(b-a)*t
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>t*t*(3-2*t)
const sprites=Array.from({length:28},(_,i)=>{
  const im=new Image()
  im.src='assets/'+(i<24?'item'+i:'hero'+(i-24))+'.webp'
  return im
})
export const ready=Promise.all(sprites.map(im=>im.decode()))
const fill=(g,c)=>{g.fillStyle=c;g.fill()}
function box(g,x,y,w,h,r,c){
  g.beginPath();g.roundRect(x,y,w,h,r);fill(g,c)
}
function circle(g,x,y,r,c){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);fill(g,c)
}
function line(g,points,color,width){
  g.beginPath()
  points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b))
  g.lineJoin='round';g.lineCap='round';g.strokeStyle=color;g.lineWidth=width;g.stroke()
}
function image(g,s,cx,cy,size){
  g.save()
  g.shadowColor='#17244877';g.shadowBlur=1;g.shadowOffsetY=2
  g.drawImage(sprites[s],cx-size/2,cy-size/2,size,size)
  g.restore()
}
const tileCache=new Map()
const palettes=[
  ['#fff0c1','#ffd892','#4368a6','#5075ae','#91b6e1','#24396c','#101d45'],
  ['#fffac4','#e9c985','#17775e','#238560','#88e897','#164636','#122f31'],
  ['#ffffff','#bcecff','#357ec4','#438dc7','#a1fff7','#244a91','#18265f'],
  ['#ffe29a','#ff9650','#564166','#675073','#ff886b','#361e45','#20142a'],
  ['#fff5b4','#ffc866','#ac5624','#b9672f','#ffbb51','#753218','#422338']
]
let themeIndex=0
function face(b,variant){
  const key=themeIndex*64+b*4+variant
  if(tileCache.has(key))return tileCache.get(key)
  const c=document.createElement('canvas')
  c.width=c.height=220
  const g=c.getContext('2d')
  g.scale(2.2,2.2)
  const sand=g.createLinearGradient(0,0,45,100)
  const [light,dark,wall,alt,shine,shadow,border]=palettes[themeIndex]
  sand.addColorStop(0,light);sand.addColorStop(1,dark)
  box(g,0,0,100,100,6,'#edc27a')
  box(g,.85,.85,98.3,98.3,6,sand)
  for(let n=0;n<9;n++){
    const a=10+(n*27+variant*9)%77,k=10+(n*49+12*variant)%83
    box(g,a,k,2+n%4,1.8,1,n%3?'#d590352c':'#fff9d6')
  }
  function block(x,w,mark){
    box(g,x,0,w,24,4,border)
    box(g,x+1.4,1.2,w-2.8,20.5,3.8,shadow)
    box(g,x+1.5,1.4,w-3,16,3.5,mark?wall:alt)
    box(g,x+3.4,2,w-6.8,3,1.5,shine)
    if(themeIndex===1&&mark)line(g,[[x+4,3],[x+9,10],[x+17,5]],'#98db4e',3)
    else if(themeIndex===2)star(g,x+w/2,10,5,'#ceffff')
    else if(themeIndex===3&&mark)line(g,[[x+8,4],[x+13,10],[x+8,16]],'#ff7336',2)
    else if(themeIndex===4)line(g,[[x+6,13],[x+12,7],[x+18,13],[x+6,13]],'#fbc062',2)
    else if(mark)line(g,[[x+5,12],[x+9,9]],shine,3)
    else circle(g,x+w-6,13,1.6,shadow)
  }
  for(let j=0;j<4;j++){
    block(0,25.5,(variant+j)%3===1)
    if(!(b&(1<<j)))block(25,50,(variant+j)%2===1)
    g.translate(100,0);g.rotate(Math.PI/2)
  }
  tileCache.set(key,c)
  return c
}
function drawTile(g,t,cx,cy,size=100){
  g.drawImage(face(t.b,t.id%4),cx-size/2,cy-size/2,size,size)
}
function treasure(g,t,cx,cy,size=100){
  if(t.prize!=null)image(g,t.prize,cx,cy,.6*size)
}
function star(g,a,b,r,color){
  g.beginPath()
  for(let i=0;i<8;i++){
    const theta=i*Math.PI/4,d=i%2?r*.35:r
    g.lineTo(a+Math.cos(theta)*d,b+Math.sin(theta)*d)
  }
  g.closePath()
  fill(g,color)
}
function markGoal(g,a,b){
  box(g,a-43,b-43,86,86,18,'#ffec643d')
  g.strokeStyle='#4b168f';g.lineWidth=12;g.stroke()
  g.strokeStyle='#ffe547';g.lineWidth=6;g.stroke()
  star(g,a-33,b-33,22,'#461678')
  star(g,a-33,b-33,16,'#ffe239')
  star(g,a-33,b-33,8,'#fff')
}
function drawTray(t,goal){
  trayCtx.setTransform(2,0,0,2,0,0);trayCtx.clearRect(0,0,100,100)
  drawTile(trayCtx,t,50,50)
  if(goal)markGoal(trayCtx,50,50)
  treasure(trayCtx,t,50,50)
  tray.setAttribute('aria-label','Tuile en réserve'+(t.prize!=null?' · '+prizes[t.prize]:''))
}
function home(i,p){
  ctx.save();ctx.translate(x(i),y(i));circle(ctx,0,0,24,ink);circle(ctx,0,0,20,colors[p])
  line(ctx,[[-12,-1],[0,-12],[12,-1]],'#fff',5)
  box(ctx,-9,-3,18,14,1,'#fff');box(ctx,-3,2,6,9,1,colors[p]);ctx.restore()
}
function token(p,a,b,size,active){
  ctx.save()
  ctx.translate(a,b)
  ctx.scale(size/100,size/100)
  if(active){circle(ctx,0,0,44,ink);circle(ctx,0,0,40,'#ffec70');circle(ctx,0,0,36,colors[p])}
  else {circle(ctx,0,0,38,ink);circle(ctx,0,0,34,colors[p])}
  image(ctx,skin(p,avatarIndex)+24,0,-6,84)
  ctx.restore()
}
function highlighter(entry){
  const [a,,,,,,b]=lanes[entry]
  const rect=[Math.min(x(a),x(b))-47,Math.min(y(a),y(b))-47,94+Math.abs(x(a)-x(b)),94+Math.abs(y(a)-y(b))]
  box(ctx,...rect,9,'#ffed551f')
  ctx.strokeStyle='#ff8b16';ctx.lineWidth=10;ctx.stroke()
  ctx.strokeStyle='#fffa71';ctx.lineWidth=5;ctx.stroke()
  ctx.save()
  ctx.translate(x(a),y(a));ctx.rotate(Math.floor(entry/3)*Math.PI/2)
  line(ctx,[[-21,-81],[0,-60],[21,-81]],ink,19)
  line(ctx,[[-21,-81],[0,-60],[21,-81]],'#fff658',10)
  ctx.restore()
}
function routeLayer(s,routes,focus){
  for(const [i,route] of routes){
    if(route.length<2)continue
    const prev=route[route.length-2]
    const path=[[x(prev),y(prev)],[x(i),y(i)]]
    line(ctx,path,'#ffa0bb',18)
    ctx.setLineDash([2,18]);line(ctx,path,'#c01463',10);ctx.setLineDash([])
  }
  if(routes.has(focus)){
    const path=routes.get(focus).map(i=>[x(i),y(i)])
    line(ctx,path,'#fff',21);line(ctx,path,'#de1261',13)
  }
  for(const [i] of routes){
    if(i===s.pawns[s.player])continue
    const r=focus===i?40:s.board[i].prize!==null?32:12
    circle(ctx,x(i),y(i),r+4,focus===i?ink:'#bd155a')
    circle(ctx,x(i),y(i),r,focus===i?'#ffeb4b':'#fffbdd')
  }
}
function begin(){
  ctx.setTransform(canvas.width/side,0,0,canvas.height/side,0,0)
  ctx.clearRect(0,0,side,side)
}
function floor(s,skip=[],show=()=>{}){
  s.board.forEach((t,i)=>{if(!skip.includes(i))drawTile(ctx,t,x(i),y(i))})
  homes.slice(0,s.pawns.length).forEach(home)
  show()
  if(prefs.aids)for(const target of targets(s))if(target>=0&&!skip.includes(target))markGoal(ctx,x(target),y(target))
  s.board.forEach((t,i)=>{if(!skip.includes(i))treasure(ctx,t,x(i),y(i))})
}
function pawns(s,omit=[]){
  const seen=s.mode==='fog'?paths(s.board,s.pawns[0]):null
  s.pawns.forEach((i,p)=>{
    if(omit.includes(p))return
    const group=s.pawns.map((v,k)=>v===i&&!omit.includes(k)?k:-1).filter(k=>k!==-1)
    const n=group.indexOf(p),stack=group.length>1,prize=s.board[i].prize!=null&&(!seen||visibleTile(i,s.pawns[0],seen))
    const a=stack?(n%2?23:-23):prize?-17:0
    const b=stack?(group.length===2?14:n>1?24:-20):prize?15:0
    if(prize&&!stack)circle(ctx,x(i),y(i),33,'#ffdf9a')
    token(p,x(i)+a,y(i)+b,stack?57:prize?75:101,p===s.player)
    if(prize&&n===group.length-1)image(ctx,s.board[i].prize,x(i)+(stack?0:25),y(i)-(stack?28:24),44)
  })
}
const visibleTile=(i,origin,seen)=>seen.has(i)||Math.abs(row(i)-row(origin))+Math.abs(col(i)-col(origin))<=2
function mist(s){
  if(s.mode!=='fog')return
  const origin=s.pawns[0],seen=paths(s.board,origin)
  for(let i=0;i<49;i++){
    if(visibleTile(i,origin,seen))continue
    const a=x(i),b=y(i)
    box(ctx,a-51,b-51,102,102,0,'#1c2956')
    circle(ctx,a,b,40,'#283865')
    circle(ctx,a-22,b+17,21,'#304374')
    star(ctx,a+12,b-13,9,'#516699')
  }
}
export function paint(s,interactive=true){
  themeIndex=s.theme??0
  colors=paints.map((_,p)=>paints[skin(p,s.color)])
  avatarIndex=s.avatar??0
  begin();drawTray(s.spare,prefs.aids&&targets(s).includes(-1))
  const human=s.player===0&&interactive
  const routes=s.phase==='move'&&human?paths(s.board,s.pawns[0]):null
  const preview=human&&prefs.preview&&s.phase==='insert'&&s.entry!==null
  const view=preview?insert(s,s.entry):s
  const reachable=preview?paths(view.board,view.pawns[0]):routes
  floor(view,[],()=>{
    if(reachable&&prefs.aids)routeLayer(view,reachable,view.selected)
    else if(routes&&s.selected!==null)routeLayer(s,new Map([[s.selected,routes.get(s.selected)]]),s.selected)
    if(s.player&&s.phase==='move'){
      const path=paths(s.board,s.pawns[s.player]).get(s.planned).map(i=>[x(i),y(i)])
      line(ctx,path,ink,18);line(ctx,path,colors[s.player],10)
      circle(ctx,x(s.planned),y(s.planned),35,ink)
      circle(ctx,x(s.planned),y(s.planned),30,colors[s.player])
    }
  })
  mist(view)
  if(s.phase==='insert'&&s.entry!==null)highlighter(s.entry)
  pawns(view)
  if(s.selected!==null&&routes){
    const a=x(s.selected)+29,b=y(s.selected)-31
    circle(ctx,a,b,15,ink);circle(ctx,a,b,11,'#57d623')
    line(ctx,[[a-6,b],[a-1,b+5],[a+6,b-5]],'#fff',4)
  }
  const pos=(a,b)=>'left:'+a/side*100+'%;top:'+b/side*100+'%'
  let html=''
  const goal=targets(view)
  if(prefs.aids)for(const i of goal)if(reachable?.has(i))html+='<span class="glint" style="'+pos(x(i),y(i))+'"></span>'
  if(human&&s.phase==='insert'){
    html+=lanes.map(([i],e)=>{
      const d=Math.floor(e/3),a=[x(i),side-25,x(i),25][d],b=[25,y(i),side-25,y(i)][d]
      return `<button type="button" class="arrow" data-entry="${e}" style="${pos(a,b)};--angle:${90*d}deg" aria-label="${laneName(e)}${e===s.blocked?' interdite':''}" aria-pressed="${e===s.entry}" ${e===s.blocked?'disabled':''}><span></span></button>`
    }).join('')
  }
  if(routes)html+=[...routes.keys()].map(i=>`<button class="cell" style="${pos(x(i),y(i))}" data-cell="${i}" aria-pressed="${s.selected===i}" aria-label="${coord(i)} ${prizes[s.board[i].prize]||''} ${goal.includes(i)?'Objectif ':''}${i===s.pawns[0]?'Rester ici':''}"></button>`).join('')
  controls.innerHTML=html
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function frames(duration,render){
  if(reduced.matches||document.hidden){render(1);return Promise.resolve()}
  return new Promise(resolve=>{
    let start
    function step(time){
      start??=time
      const t=clamp((time-start)/duration)
      render(t)
      if(t<1)requestAnimationFrame(step)
      else resolve()
    }
    requestAnimationFrame(step)
  })
}
function sparks(a,b,t){
  ctx.save()
  ctx.globalAlpha=Math.sin(t*Math.PI)
  for(let i=0;i<14;i++){
    const r=32+t*(40+i%5*9),k=2.4*i
    const u=a+r*Math.cos(k),v=b+r*Math.sin(k)
    const size=3+i%5
    line(ctx,[[u-size,v],[u+size,v]],'#fff997',3)
    line(ctx,[[u,v-size],[u,v+size]],'#fffdc9',3)
  }
  ctx.restore()
}
export async function slide(before,after,multiplier){
  const lane=lanes[after.entry],first=lane[0],last=lane[6]
  const dx=x(lane[1])-x(first),dy=y(lane[1])-y(first)
  const moving=before.pawns.map((i,p)=>lane.includes(i)?p:-1).filter(p=>p>=0)
  controls.innerHTML=''
  const goal=goals(before,0)
  await frames(800*multiplier,t=>{
    begin()
    const q=clamp((t-.15)/.66),travel=smooth(q)-.105*Math.sin(q*Math.PI*2)
    const settled=clamp((t-.75)/.25)
    floor(before,lane)
    highlighter(after.entry)
    pawns(before,moving)
    ctx.save()
    ctx.beginPath();ctx.roundRect(2,2,side-4,side-4,24);ctx.clip()
    for(let n=-1;n<7;n++){
      const tile=n<0?before.spare:before.board[lane[n]]
      const extra=n===-1?44*(1-travel):n===6?-44*travel:0
      const offset=n+travel+extra/100
      const a=x(first)+dx*offset,b=y(first)+dy*offset
      const factor=n===-1?(.56+.44*travel)*smooth(clamp(t/.2)):n===6?(1-.44*travel)*(1-settled):1
      if(factor<.01)continue
      ctx.save();ctx.translate(a,b)
      if(n===-1||n===6){
        ctx.rotate((n===-1?1-travel:travel)*-.12)
        ctx.shadowColor='#ffce32';ctx.shadowBlur=22
      }
      ctx.scale(factor,factor)
      drawTile(ctx,tile,0,0)
      if(prefs.aids&&goal.includes(tile.prize))markGoal(ctx,0,0)
      treasure(ctx,tile,0,0)
      ctx.restore()
    }
    for(const p of moving){
      const i=before.pawns[p],wrap=i===last
      const jump=wrap?smooth(q):travel
      const a=mix(x(i),x(after.pawns[p]),jump)
      const b=mix(y(i),y(after.pawns[p]),jump)
      const lift=Math.sin(q*Math.PI)
      token(p,a+(wrap&&dy?38*lift:0),b-lift*(wrap?68:9),93+lift*(wrap?35:6),p===before.player)
    }
    ctx.restore()
    mist(before)
    if(t>.62)sparks(x(first),y(first),(t-.62)/.38)
    if(t>.68)sparks(x(last),y(last),(t-.68)/.32)
  })
  drawTray(after.spare,prefs.aids&&targets(after).includes(-1))
  if(!reduced.matches)tray.animate([{transform:'scale(.5) rotate(-12deg)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:240})
}
export async function walk(s,dest,multiplier){
  const route=paths(s.board,s.pawns[s.player]).get(dest)
  controls.innerHTML=''
  const length=route.length-1
  let step=-1
  await frames((length?Math.min(1750,240+length*145):230)*multiplier,t=>{
    begin()
    const offset=t*length,i=Math.floor(offset),a=route[i],b=route[i+1]??a
    const u=smooth(offset-i),cx=mix(x(a),x(b),u),cy=mix(y(a),y(b),u)
    floor(s,[],()=>{
      const points=[[cx,cy],...route.slice(i+1).map(j=>[x(j),y(j)])]
      line(ctx,points,s.player?ink:'#fff',19);line(ctx,points,s.player?colors[s.player]:'#df1964',11)
      for(let j=Math.max(0,i-2);j<=i;j++){
        star(ctx,x(route[j]),y(route[j]),15-(offset-j)*4,'#fff')
      }
    })
    mist(s)
    pawns(s,[s.player])
    if(i!==step&&length&&multiplier===1&&(length<10||i%2===0))cue('step',!s.player)
    step=i
    const leap=Math.sin((offset-i)*Math.PI)
    circle(ctx,cx,cy+10,33-leap*8,'#18254e60')
    ctx.save()
    ctx.translate(cx,cy-leap*21);ctx.rotate((i%2?1:-1)*leap*.14)
    token(s.player,0,0,100+leap*8,true)
    ctx.restore()
  })
}

export async function celebrate(s,dest,multiplier){
  if(reduced.matches||document.hidden)return
  const a=x(dest),b=y(dest),sign=b<200?1:-1
  await frames(790*multiplier,t=>{
    begin()
    floor(s)
    mist(s)
    pawns({...s,player:s.last.player})
    const rise=1-(1-t)**3,fade=clamp((1-t)*4)
    ctx.save()
    ctx.globalAlpha=fade
    const halo=ctx.createRadialGradient(a,b,0,a,b,130)
    halo.addColorStop(0,'#fffca4dd');halo.addColorStop(1,'#ffbf1100')
    circle(ctx,a,b,130,halo)
    ctx.beginPath();ctx.arc(a,b,24+rise*98,0,2*Math.PI)
    ctx.strokeStyle='#fff9ab';ctx.lineWidth=9*(1-t);ctx.stroke()
    for(let i=0;i<30;i++){
      const angle=i*2.4,r=(56+17*(i%7))*rise
      const u=a+Math.cos(angle)*r,v=b+Math.sin(angle)*r+55*t*t
      star(ctx,u,v,(6+i%9)*(1-t*.58),['#ffb300','#fff','#fff86a'][i%3])
    }
    image(ctx,s.last.prize,a,b+sign*rise*110,60+Math.sin(t*Math.PI)*56)
    ctx.restore()
  })
}
