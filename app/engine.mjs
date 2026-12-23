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
export const levels=['Facile','Normal','Difficile']
export function createGame(count=3,random=Math.random,{difficulty=1,quick=false}={}) {
  if(![2,3,4].includes(count)) throw Error('Effectif invalide')
  if(!levels[difficulty]||!Number.isInteger(difficulty))throw Error('Difficulté invalide')
  const quota=quick?3:24/count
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
  return {
    version:1,board,spare:loose[0],pawns:homes.slice(0,count),
    difficulty,quota,decks:Array.from({length:count},()=>deck.splice(0,quota)),
    player:0,turn:1,phase:'insert',blocked:-1,entry:null,selected:null,
    planned:null,last:null,winner:null
  }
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
  const prize=decks[p].length&&dest===objective(s)?decks[p][0]:null
  if(prize!==null)decks[p]=decks[p].slice(1)
  const won=!decks[p].length&&dest===homes[p]
  const last={prize,player:p,dest,entry:s.entry,route:paths(s.board,s.pawns[p]).get(dest)}
  return {...s,pawns,decks,last,history:[last,...(s.history||[])].slice(0,s.pawns.length),
    phase:won?'end':'insert',winner:won?p:null,player:won?p:(p+1)%pawns.length,
    turn:s.turn+1,entry:null,selected:null,planned:null}
}

const distance=(a,b)=>b===-1?16:Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b))
const rotations=b=>[...new Set([0,1,2,3].map(n=>rotate(b,n)))]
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
function forecast(candidate,goal,returning){
  const {after,dest}=candidate
  const me=after.player,rival=(me+1)%after.pawns.length
  const pawns=after.pawns.slice()
  pawns[me]=dest
  const state={...after,pawns,phase:'insert',player:rival}
  const variants=rotations(state.spare.b)
  let total=0,worst=Infinity,count=0,allowsWin=false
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
      worst=Math.min(score,worst)
      count++
    }
  }
  return .6*total/count+.4*worst-(allowsWin?115:0)
}
export function choose({board,spare,pawns,blocked,player,turn,difficulty=1},goal,returning=false){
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
      const target=goal===undefined?homes[player]:after.board.findIndex(t=>t.prize===goal)
      const routes=paths(after.board,after.pawns[player])
      const pressure=difficulty===2?region(after.board,after.pawns[rival]).size:0
      let best
      for(const [dest,path] of routes){
        const dist=distance(dest,target)
        // Le même tour rejoué après une fermeture donne le même résultat.
        const variation=Math.abs(Math.sin(turn*73+dest*37+e*131+b*13))*((turn%11===0)?48:7)
        const hit=target===dest
        const rank=(hit?(goal===undefined?5000:1000):0)-dist*16+routes.size*.7-path.length*.15+variation-pressure*.85
        if(!best||rank>best.rank)best={entry:e,b,dest,rank,after,hit}
      }
      candidates.push(best)
    }
  }
  candidates.sort((a,b)=>b.rank-a.rank)
  let winner=candidates[0]
  // Une manche sur cinq, privilégier la course pour éviter les blocages mutuels.
  if(difficulty===2&&Math.floor((turn-1)/pawns.length)%5!==4){
    // En fin de partie, vérifier aussi les défenses moins bien classées.
    const finalists=returning?candidates:candidates.slice(0,8)
    for(const c of finalists)c.rank+=forecast(c,goal,returning)
    winner=finalists.reduce((best,c)=>c.rank>best.rank?c:best)
  }
  const {entry,b,dest,rank}=winner
  return {entry,b,dest,rank}
}
export function validate(s){
  if(!s||s.version!==1||!Array.isArray(s.board)||s.board.length!==49||
    !['insert','move','end'].includes(s.phase)||![2,3,4].includes(s.pawns?.length)||
    s.decks?.length!==s.pawns.length||s.pawns[s.player]===undefined||
    (s.difficulty!==undefined&&(!Number.isInteger(s.difficulty)||!levels[s.difficulty]))||
    (s.quota!==undefined&&![3,24/s.pawns.length].includes(s.quota)))return false
  const tiles=[...s.board,s.spare]
  return tiles.every(t=>t&&[3,5,6,7,9,10,11,12,13,14].includes(t.b))&&
    new Set(tiles.map(t=>t.id)).size===50&&
    s.pawns.every(i=>Number.isInteger(i)&&i>=0&&i<49)&&
    s.decks.every(d=>Array.isArray(d)&&d.length<=(s.quota??24/s.pawns.length)&&d.every(id=>prizes[id]))
}
