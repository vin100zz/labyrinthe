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
export function createGame(count=3,random=Math.random) {
  if(![2,3,4].includes(count)) throw Error('Effectif invalide')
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
    decks:Array.from({length:count},()=>deck.splice(0,24/count)),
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
  return {...s,pawns,decks,last:{prize,player:p,dest,entry:s.entry},
    phase:won?'end':'insert',winner:won?p:null,player:won?p:(p+1)%pawns.length,
    turn:s.turn+1,entry:null,selected:null,planned:null}
}

// Le décideur ne reçoit que les données publiques et sa propre carte.
export function choose({board,spare,pawns,blocked,player,turn},goal){
  const state={board,spare,pawns,blocked,player,phase:'insert'}
  const variants=new Set([0,1,2,3].map(n=>rotate(spare.b,n)))
  let best
  for(let e=0;e<12;e++){
    if(e===blocked)continue
    for(const b of variants){
      const after=insert(state,e,b)
      const target=goal===undefined?homes[player]:after.board.findIndex(t=>t.prize===goal)
      const routes=paths(after.board,after.pawns[player])
      for(const [dest,path] of routes){
        const dist=target===-1?16:Math.abs(row(dest)-row(target))+Math.abs(col(dest)-col(target))
        // Le même tour rejoué après une fermeture donne le même résultat.
        const variation=Math.abs(Math.sin(turn*73+dest*37+e*131+b*13))*((turn%11===0)?48:7)
        const rank=(target===dest?1000:0)-dist*16+routes.size*.7-path.length*.15+variation
        if(!best||rank>best.rank)best={entry:e,b,dest,rank}
      }
    }
  }
  return best
}
export function validate(s){
  if(!s||s.version!==1||!Array.isArray(s.board)||s.board.length!==49||
    !['insert','move','end'].includes(s.phase)||![2,3,4].includes(s.pawns?.length)||
    s.decks?.length!==s.pawns.length||s.pawns[s.player]===undefined)return false
  const tiles=[...s.board,s.spare]
  return tiles.every(t=>t&&[3,5,6,7,9,10,11,12,13,14].includes(t.b))&&
    new Set(tiles.map(t=>t.id)).size===50&&
    s.pawns.every(i=>Number.isInteger(i)&&i>=0&&i<49)&&
    s.decks.every(d=>Array.isArray(d)&&d.every(id=>prizes[id]))
}
