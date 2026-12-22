import {lanes, row, col, homes, paths, coord, laneName, prizes} from './engine.mjs'

const canvas=document.querySelector('#tiles'), ctx=canvas.getContext('2d')
const tray=document.querySelector('#spare'), trayCtx=tray.getContext('2d')
const controls=document.querySelector('#targets')
const C=100, pad=48, side=796, ink='#14244d'
const colors=['#68ed40','#ff4b32','#ffce21','#35b6ff']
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
function face(b,variant){
  const key=b*4+variant
  if(tileCache.has(key))return tileCache.get(key)
  const c=document.createElement('canvas')
  c.width=c.height=220
  const g=c.getContext('2d')
  g.scale(2.2,2.2)
  const sand=g.createLinearGradient(0,0,45,100)
  sand.addColorStop(0,'#fff0c1');sand.addColorStop(1,'#ffd892')
  box(g,0,0,100,100,6,'#b67e46')
  box(g,.85,.85,98.3,98.3,6,sand)
  for(let n=0;n<9;n++){
    const a=10+(n*27+variant*9)%77,k=10+(n*49+12*variant)%83
    box(g,a,k,2+n%4,1.8,1,n%3?'#d590352c':'#fff9d6')
  }
  function block(x,w,mark){
    box(g,x,0,w,25.8,4,'#16264c')
    box(g,x+1.4,1.2,w-2.8,22,3.8,'#35487b')
    box(g,x+1.5,1.4,w-3,17.4,3.5,mark?'#5279b1':'#5a80b5')
    box(g,x+3.4,2,w-6.8,3,1.5,'#91b6e1')
    if(mark)line(g,[[x+5,12],[x+9,9]],'#80a3d3',3)
    else circle(g,x+w-6,13,1.6,'#45669c')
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
  if(t.prize!=null)image(g,t.prize,cx,cy,.55*size)
}
function drawTray(t){
  trayCtx.setTransform(2,0,0,2,0,0);trayCtx.clearRect(0,0,100,100)
  drawTile(trayCtx,t,50,50);treasure(trayCtx,t,50,50)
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
  image(ctx,p+24,0,-6,84)
  ctx.restore()
}
function highlighter(entry){
  const [a,,,,,,b]=lanes[entry]
  const rect=[Math.min(x(a),x(b))-47,Math.min(y(a),y(b))-47,94+Math.abs(x(a)-x(b)),94+Math.abs(y(a)-y(b))]
  box(ctx,...rect,9,'#ffed551f')
  ctx.strokeStyle='#ff8b16';ctx.lineWidth=10;ctx.stroke()
  ctx.strokeStyle='#fffa71';ctx.lineWidth=5;ctx.stroke()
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
  s.board.forEach((t,i)=>{if(!skip.includes(i))treasure(ctx,t,x(i),y(i))})
}
function pawns(s,omit=[]){
  s.pawns.forEach((i,p)=>{
    if(omit.includes(p))return
    const group=s.pawns.map((v,k)=>v===i&&!omit.includes(k)?k:-1).filter(k=>k!==-1)
    const n=group.indexOf(p),stack=group.length>1,prize=s.board[i].prize!=null
    const a=stack?(n%2?23:-23):prize?-17:0
    const b=stack?(n>1?24:-20):prize?15:0
    token(p,x(i)+a,y(i)+b,stack?57:prize?75:101,p===s.player)
    if(prize)image(ctx,s.board[i].prize,x(i)+25,y(i)-24,44)
  })
}
export function paint(s,interactive=true){
  begin();drawTray(s.spare)
  const human=s.player===0&&interactive
  const routes=s.phase==='move'&&human?paths(s.board,s.pawns[0]):null
  floor(s,[],()=>{
    if(s.phase==='insert'&&s.entry!==null)highlighter(s.entry)
    if(routes)routeLayer(s,routes,s.selected)
  })
  pawns(s)
  if(s.selected!==null&&routes){
    const a=x(s.selected)+29,b=y(s.selected)-31
    circle(ctx,a,b,15,ink);circle(ctx,a,b,11,'#57d623')
    line(ctx,[[a-6,b],[a-1,b+5],[a+6,b-5]],'#fff',4)
  }
  const pos=(a,b)=>'left:'+a/side*100+'%;top:'+b/side*100+'%'
  let html=''
  if(human&&s.phase==='insert'){
    html=lanes.map(([i],e)=>{
      const d=Math.floor(e/3),a=[x(i),side-25,x(i),25][d],b=[25,y(i),side-25,y(i)][d]
      return `<button type="button" class="arrow" data-entry="${e}" style="${pos(a,b)};--angle:${90*d}deg" aria-label="${laneName(e)}${e===s.blocked?' interdite':''}" aria-pressed="${e===s.entry}" ${e===s.blocked?'disabled':''}><span></span></button>`
    }).join('')
  }
  if(routes)html=[...routes.keys()].map(i=>`<button class="cell" style="${pos(x(i),y(i))}" data-cell="${i}" aria-pressed="${s.selected===i}" aria-label="${coord(i)} ${prizes[s.board[i].prize]||''} ${i===s.pawns[0]?'Rester ici':''}"></button>`).join('')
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
  await frames(780*multiplier,t=>{
    begin()
    const q=clamp((t-.18)/.62),travel=smooth(q)+.045*Math.sin(q*Math.PI*2)*-1
    const settled=clamp((t-.75)/.25)
    floor(before,lane,()=>highlighter(after.entry))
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
      drawTile(ctx,tile,0,0,100*factor);treasure(ctx,tile,0,0,100*factor)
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
    if(t>.62)sparks(x(first),y(first),(t-.62)/.38)
    if(t>.68)sparks(x(last),y(last),(t-.68)/.32)
  })
  drawTray(after.spare)
  if(!reduced.matches)tray.animate([{transform:'scale(.5) rotate(-12deg)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:240})
}
export async function walk(s,dest,multiplier){
  const route=paths(s.board,s.pawns[s.player]).get(dest)
  controls.innerHTML=''
  const length=route.length-1
  await frames((length?Math.min(1400,190+length*115):260)*multiplier,t=>{
    begin()
    floor(s,[],()=>{
      const points=route.map(i=>[x(i),y(i)])
      line(ctx,points,'#fff',19);line(ctx,points,'#df1964',11)
    })
    pawns(s,[s.player])
    const offset=t*length,i=Math.floor(offset),a=route[i],b=route[i+1]??a
    const leap=Math.sin((offset-i)*Math.PI)
    token(s.player,mix(x(a),x(b),offset-i),mix(y(a),y(b),offset-i)-leap*16,100+leap*7,true)
  })
}
