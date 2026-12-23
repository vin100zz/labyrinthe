/** Cases 0..48, par lignes. Bits des ouvertures dans l'ordre N E S O. */
export const names = ['Toi', 'Léo', 'Zoé', 'Noé']
export const homes = [42, 6, 0, 48]
export const prizes = [
  'Grimoire','Bourse','Couronne','Clé','Calice','Rubis','Potion','Coffre',
  'Anneau','Miroir','Heaume','Épée','Fantôme','Chouette','Nain','Dragon',
  'Scarabée','Licorne','Souris','Chauve-souris','Araignée','Chat','Lézard','Chandelier'
]
export const row = i => Math.floor(i / 7)
export const col = i => i % 7
export const coord = i => 'ABCDEFG'[col(i)] + (row(i)+1)
const steps = [-7,1,7,-1]
const edge = [1,3,5,13,27,41,43,45,47,7,21,35]
export const lanes = edge.map((from,e) =>
  Array.from({length:7},(_,i)=>from-i*steps[Math.floor(e/3)]))
export const direction = e => ['le bas','la gauche','le haut','la droite'][Math.floor(e/3)]
export const laneName = e => (Math.floor(e/3)%2?'Ligne ':'Colonne ')+(2+2*(e%3))+' vers '+direction(e)
export const rotate = (b, turns=1) => {
  const n = (turns+4)%4
  return ((b<<n)|(b>>(4-n)))&15
}
function shuffle(items,random) {
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
export const levels=['Facile','Normal','Difficile','Expert']
export const styles=['Opportuniste','Agressive','Exploratrice']
export const skin=(p,choice=0)=>p===0?choice:p===choice?0:p
export function boardRandom(code){
  if(!/^[A-Z0-9]{1,16}$/.test(code))throw Error('Code invalide')
  let state=17
  for(const c of code)state=(Math.imul(state,37)+c.charCodeAt(0))>>>0
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}
export const modes={
  classic:['Classique','Trouve tes trésors dans l’ordre et rentre au camp.'],
  express:['Express','Trois trésors dans l’ordre, puis retour au camp.'],
  race:['Course au trésor','Même cible pour tous. Chaque prise change la cible. Atteins le quota en premier.'],
  free:['Chasse libre','Trouve tes trésors dans l’ordre de ton choix, puis rentre au camp.'],
  clock:['Contre-la-montre','En solo, récupère un maximum de trésors en cinq minutes de jeu actif.'],
  puzzle:['Puzzle','En solo, rejoins le trésor en deux poussées. Pas de retour au camp.'],
  fog:['Brouillard de guerre','Seuls tes environs et les chemins accessibles sont visibles. Reviens au camp après la chasse.'],
  zen:['Solo zen','À ton rythme, retrouve tes trésors puis reviens au camp.']
}
export const solo=mode=>['zen','puzzle','clock'].includes(mode)
export function createGame(count=3,random=Math.random,{difficulty=1,quick=false,mode=quick?'express':'classic',amount}={}) {
  if(!Object.hasOwn(modes,mode))throw Error('Mode invalide')
  if(solo(mode))count=1
  else if(![2,3,4].includes(count)) throw Error('Effectif invalide')
  if(!levels[difficulty]||!Number.isInteger(difficulty))throw Error('Difficulté invalide')
  const quota=({express:3,puzzle:1,clock:24})[mode]??amount??(count===1?6:24/count)
  if(!Number.isInteger(quota)||quota<1||quota>24/count)throw Error('Nombre de trésors invalide')
  const board=Array(49).fill(null)
  const fixed=[6,14,14,12,7,7,14,13,7,11,13,13,3,11,11,9]
  const ids=[0,2,4,6,14,16,18,20,28,30,32,34,42,44,46,48]
  const rewards=[null,0,1,null,6,2,3,4,8,7,5,9,null,23,10,null]
  ids.forEach((id,i)=>board[id]={id,b:fixed[i],prize:rewards[i]})
  const loose=Array.from({length:34},(_,i)=>({
    id:49+i,b:rotate(i<6?7:i<22?3:5,Math.floor(random()*4)),
    prize:i<12?[11,12,13,14,15,16,17,18,19,20,21,22][i]:null
  }))
  shuffle(loose,random)
  for(let i=0;i<49;i++) if(!board[i])board[i]=loose.pop()
  const deck=shuffle(prizes.map((_,i)=>i),random)
  const state={
    version:1,board,spare:loose[0],pawns:homes.slice(0,count),
    mode,difficulty,quota,decks:Array.from({length:count},(_,i)=>deck.slice(i*quota,(i+1)*quota)),
    player:0,turn:1,phase:'insert',blocked:-1,entry:null,selected:null,
    planned:null,last:null,winner:null
  }
  if(mode==='race'){
    state.shared=deck
    state.decks=state.decks.map(()=>deck.slice(0,quota))
  }
  if(mode==='clock')Object.assign(state,{remaining:300000,collected:0})
  if(mode==='puzzle')state.decks=[[puzzleGoal(state,deck)]]
  return state
}
export const goals=(s,p=s.player)=>s.mode==='free'?s.decks[p]:s.decks[p].slice(0,1)
export function targets(s,p=0){
  if(!s.decks[p].length)return [homes[p]]
  return goals(s,p).map(prize=>s.board.findIndex(t=>t.prize===prize))
}
export function objective(s,p=s.player){
  const prize=s.decks[p][0]
  return prize===undefined?homes[p]:s.board.findIndex(t=>t.prize===prize)
}
export function paths(board,start) {
  const routes=new Map([[start,[start]]])
  for(const [i,path] of routes){
    for(let d=0;d<4;d++){
      if((d===1 && col(i)===6)||(d===3 && col(i)===0))continue
      const next=i+steps[d]
      if(!board[next]||routes.has(next))continue
      if((board[i].b & (1<<d)) && (board[next].b & (1<<((d+2)%4)))){
        routes.set(next,[...path,next])
      }
    }
  }
  return routes
}
export function insert(s,entry,b=s.spare.b){
  if(s.phase!=='insert'||!Number.isInteger(entry)||!lanes[entry]||entry===s.blocked)
    throw Error('Entrée interdite')
  if(![0,1,2,3].some(r=>rotate(s.spare.b,r)===b)) throw Error('Orientation invalide')
  const line=lanes[entry],board=s.board.slice()
  const spare=board[line[6]]
  for(let i=6;i>0;i--)board[line[i]]=board[line[i-1]]
  board[line[0]]={...s.spare,b}
  const pawns=s.pawns.map(pos=>{
    const i=line.indexOf(pos)
    return i<0?pos:line[(i+1)%7]
  })
  return {...s,board,spare,pawns,blocked:(entry+6)%12,phase:'move',entry,selected:null}
}
export function move(s,dest){
  const p=s.player
  if(s.phase!=='move'||!paths(s.board,s.pawns[p]).has(dest))throw Error('Destination inaccessible')
  const pawns=[...s.pawns], decks=s.decks.slice()
  pawns[p]=dest
  const item=s.board[dest].prize
  const prize=goals(s,p).includes(item)?item:null
  let shared=s.shared
  if(prize!==null){
    decks[p]=decks[p].filter(id=>id!==prize)
    if(s.mode==='race'){
      shared=shared.slice(1)
      for(let i=0;i<decks.length;i++)decks[i]=shared.slice(0,decks[i].length)
    }
  }
  const timed=s.mode==='clock'
  if(timed&&prize!==null)decks[p]=[...decks[p],prize]
  const won=!decks[p].length&&(['puzzle','race'].includes(s.mode)||dest===homes[p])
  const failed=s.mode==='puzzle'&&s.turn>=2&&!won
  const last={prize,player:p,dest,entry:s.entry,route:paths(s.board,s.pawns[p]).get(dest)}
  return {...s,...(timed?{collected:s.collected+Number(prize!==null)}:{}),...(shared?{shared}:{}),pawns,decks,last,history:[last,...(s.history||[])].slice(0,s.pawns.length),
    phase:won||failed?'end':'insert',winner:won?p:null,player:won?p:(p+1)%pawns.length,
    turn:s.turn+1,entry:null,selected:null,planned:null}
}

const distance=(a,b)=>b===-1?16:Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))
const rotations=b=>[...new Set([0,1,2,3].map(n=>rotate(b,n)))]
function* pushes(state){
  for(let entry=0;entry<12;entry++)if(entry!==state.blocked){
    for(const b of rotations(state.spare.b))yield insert(state,entry,b)
  }
}
// Écarter les solutions en un coup. À chaque première poussée on peut
// terminer sur toute la composante accessible, puis subir la seconde.
function puzzleGoal(state,deck){
  const first=[],easy=new Set()
  for(const a of pushes(state)){
    const starts=[...region(a.board,a.pawns[0])]
    first.push([a,starts])
    for(const i of starts)easy.add(a.board[i].prize)
  }
  for(const [a,starts] of first){
    for(const b of pushes({...a,phase:'insert',pawns:starts})){
      const visited=new Set()
      for(const start of b.pawns){
        if(visited.has(start))continue
        for(const i of region(b.board,start)){
          visited.add(i)
          const item=b.board[i].prize
          if(item!==null&&!easy.has(item))return item
        }
      }
    }
  }
  return deck.find(id=>easy.has(id))
}
// Composante connexe sans construire les chemins pendant les simulations.
function region(board,start){
  const seen=new Set([start])
  for(const i of seen){
    for(let d=0;d<4;d++){
      if(!(board[i].b & (1<<d))||(d===1&&col(i)===6)||(d===3&&col(i)===0))continue
      const next=i+steps[d]
      if(board[next]?.b & (1<<((d+2)%4)))seen.add(next)
    }
  }
  return seen
}
// Évaluer toutes les ripostes du prochain joueur sur une sélection de coups.
// Seule la fin de sa pile est publique, jamais son trésor courant.
function forecast(candidate,goal,returning,expert){
  const {after,dest}=candidate
  const me=after.player,rival=(me+1)%after.pawns.length
  const pawns=after.pawns.slice()
  pawns[me]=dest
  const state={...after,pawns,phase:'insert',player:rival}
  const variants=rotations(state.spare.b)
  let total=0,worst=Infinity,count=0,allowsWin=false,danger
  for(let e=0;e<12;e++){
    if(e===state.blocked)continue
    for(const b of variants){
      const reply=insert(state,e,b)
      const theirs=region(reply.board,reply.pawns[rival])
      if(returning&&theirs.has(homes[rival]))allowsWin=true
      const ours=theirs.has(reply.pawns[me])?theirs:region(reply.board,reply.pawns[me])
      const target=goal===undefined?homes[me]:reply.board.findIndex(t=>t.prize===goal)
      const reach=!candidate.hit&&ours.has(target)?45:0
      const score=reach+Math.min(ours.size,16)-theirs.size*1.6
      total+=score
      if(score<worst){worst=score;danger=reply}
      count++
    }
  }
  let value=.6*total/count+.4*worst-(allowsWin?(expert?180:115):0)
  if(expert&&!candidate.hit)value+=continuation(danger,me,goal)
  return value
}
// Simuler les autres adversaires en défense puis notre meilleure réponse.
function continuation(state,me,goal){
  const score=s=>{
    const target=goal===undefined?homes[me]:s.board.findIndex(t=>t.prize===goal)
    const area=region(s.board,s.pawns[me])
    if(area.has(target))return 52
    let best=16
    for(const i of area)best=Math.min(best,distance(i,target))
    return Math.min(area.size,12)-best*3
  }
  for(let player=(state.player+1)%state.pawns.length;;player=(player+1)%state.pawns.length){
    let worst=Infinity,best=-Infinity,defense
    for(const after of pushes({...state,player,phase:'insert'})){
      const value=score(after)
      if(value<worst){worst=value;defense=after}
      best=Math.max(best,value)
    }
    if(player===me)return best
    state=defense
  }
}
export function choose({board,spare,pawns,blocked,player,turn,difficulty=1,profiles},goal,returning=false){
  const options=Array.isArray(goal)?goal:goal===undefined?[]:[goal]
  const style=profiles?.[player-1]??0
  const blockWeight=style===1?2.45:style===2 ? .2 : difficulty>=2 ? .85 : 0
  const spaceWeight=style===2?2.5:style===1 ? .4 : .7
  const state={board,spare,pawns,blocked,player,phase:'insert'}
  const variants=rotations(spare.b)
  const candidates=[]
  const rival=(player+1)%pawns.length
  for(let e=0;e<12;e++){
    if(e===blocked)continue
    // Un débutant examine seulement quatre des douze flèches.
    if(difficulty===0&&(e+Math.floor((turn-1)/pawns.length)+player)%3!==0)continue
    for(const b of variants){
      const after=insert(state,e,b)
      const choices=options.length?options.map(id=>after.board.findIndex(t=>t.prize===id)):[homes[player]]
      const routes=paths(after.board,after.pawns[player])
      const pressure=blockWeight?region(after.board,after.pawns[rival]).size:0
      let best
      for(const [dest,path] of routes){
        const target=choices.reduce((a,b)=>distance(dest,a)<=distance(dest,b)?a:b)
        const dist=distance(dest,target)
        // Le même tour rejoué après une fermeture donne le même résultat.
        const variation=Math.abs(Math.sin(turn*73+dest*37+e*131+b*13))*((turn%11===0)?48:7)
        const hit=target===dest
        const rank=(hit?(options.length?1000:5000):0)-dist*16+routes.size*spaceWeight-path.length*.15+variation-pressure*blockWeight
        if(!best||rank>best.rank)best={entry:e,b,dest,rank,after,hit,aim:target<0?options[0]:after.board[target].prize??undefined}
      }
      candidates.push(best)
    }
  }
  candidates.sort((a,b)=>b.rank-a.rank)
  let winner=candidates[0]
  // Une manche sur cinq, privilégier la course pour éviter les blocages mutuels.
  if(difficulty>=2&&Math.floor((turn-1)/pawns.length)%5!==4){
    // En fin de partie, vérifier aussi les défenses moins bien classées.
    const finalists=returning?candidates:candidates.slice(0,difficulty===3?12:8)
    for(const c of finalists)c.rank+=forecast(c,c.aim,returning,difficulty===3)
    winner=finalists.reduce((best,c)=>c.rank>best.rank?c:best)
  }
  const {entry,b,dest,rank}=winner
  return {entry,b,dest,rank}
}
export function validate(s){
  if(!s||s.version!==1||!Array.isArray(s.board)||s.board.length!==49||
    !['insert','move','end'].includes(s.phase)||!(solo(s.mode)?[1]:[2,3,4]).includes(s.pawns?.length)||
    !Object.hasOwn(modes,s.mode??'classic')||
    (s.theme!==undefined&&![0,1,2,3,4].includes(s.theme))||
    (s.code!==undefined&&!/^[A-Z0-9]{1,16}$/.test(s.code))||
    ![s.avatar??0,s.color??0].every(i=>[0,1,2,3].includes(i))||
    (s.profiles!==undefined&&(!Array.isArray(s.profiles)||!s.profiles.every(i=>[0,1,2].includes(i))))||
    s.decks?.length!==s.pawns.length||s.pawns[s.player]===undefined||
    (s.difficulty!==undefined&&(!Number.isInteger(s.difficulty)||!levels[s.difficulty]))||
    (s.quota!==undefined&&(!Number.isInteger(s.quota)||s.quota<1||s.quota>24/s.pawns.length))||
    (s.mode==='clock'&&(!Number.isFinite(s.remaining)||s.remaining<0||s.remaining>300000||!Number.isInteger(s.collected)||s.collected<0))||
    (s.mode==='race'&&!Array.isArray(s.shared)))return false
  const tiles=[...s.board,s.spare]
  return tiles.every(t=>t&&[3,5,6,7,9,10,11,12,13,14].includes(t.b))&&
    new Set(tiles.map(t=>t.id)).size===50&&
    s.pawns.every(i=>Number.isInteger(i)&&i>=0&&i<49)&&
    s.decks.every(d=>Array.isArray(d)&&d.length<=(s.quota??24/s.pawns.length)&&d.every(id=>prizes[id]))
}
