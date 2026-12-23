import test from 'node:test'
import {boardRandom,skin} from '../app/engine.mjs'
import assert from 'node:assert/strict'
import {createGame,insert,move,lanes,rotate,homes,paths,choose,validate,objective,goals} from '../app/engine.mjs'

const rng=seed=>()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
test('code reproductible, quota et apparences distinctes',()=>{
 const create=()=>createGame(4,boardRandom('LAB21'),{amount:4})
 const s=create()
 assert.deepEqual(s,create())
 assert.deepEqual(s.decks.map(d=>d.length),[4,4,4,4])
 assert.notDeepEqual(s.board,createGame(4,boardRandom('LAB22')).board)
 assert.throws(()=>createGame(4,rng(1),{amount:7}))
 for(let c=0;c<4;c++)assert.equal(new Set([0,1,2,3].map(p=>skin(p,c))).size,4)
})
test('course commune, chasse libre et variantes sans adversaires',()=>{
 for(const mode of ['race','free','fog','zen','clock']){
   let s=createGame(3,rng(40),{mode})
   while(s.phase!=='end'&&s.turn<=300&&s.collected!==25){
     assert(validate(s))
     if(mode==='race')assert(s.decks.every(d=>d[0]===s.shared[0]))
     const plan=choose(s,goals(s))
     s=move(insert(s,plan.entry,plan.b),plan.dest)
   }
   if(mode==='clock'){
     assert.equal(s.collected,25)
     assert.equal(s.decks[0].length,24)
     continue
   }
   assert.equal(s.phase,'end',mode)
   assert.equal(s.decks[s.winner].length,0)
 }
})
test('le puzzle admet une solution en deux poussées autorisées',()=>{
 for(let seed=0;seed<8;seed++){
   const s=createGame(1,rng(seed),{mode:'puzzle'})
   const goal=s.decks[0][0]
   let solved=false
   for(let e=0;e<12&&!solved;e++)for(let r=0;r<4&&!solved;r++){
     const a=insert(s,e,rotate(s.spare.b,r))
     for(const dest of paths(a.board,a.pawns[0]).keys()){
       const b=move(a,dest)
       if(b.winner===0){solved=true;break}
       const plan=choose(b,goal)
       const result=move(insert(b,plan.entry,plan.b),plan.dest)
       assert.equal(result.phase,'end')
       if(result.winner===0){solved=true;break}
     }
   }
   assert(solved)
 }
})
test('24 trésors uniques, 34 mobiles, piles égales, rotations réversibles',()=>{
 for(const n of [2,3,4]){
   const game=createGame(n,rng(n))
   const tiles=game.board.concat(game.spare)
   assert(validate(game))
   assert.equal(tiles.filter(t=>t.id>=49).length,34)
   assert.equal(tiles.filter(t=>t.prize!==null).length,24)
   assert.deepEqual(new Set(tiles.map(t=>t.prize).filter(p=>p!==null)),new Set(game.decks.flat()))
   assert.equal(new Set(game.decks.flat()).size,24)
   for(const deck of game.decks)assert.equal(deck.length,24/n)
   for(const t of tiles)assert.equal(rotate(rotate(t.b),-1),t.b)
 }
})
test('les douze poussées, les expulsions groupées et l’interdiction du retour direct',()=>{
 lanes.forEach((lane,e)=>{
   const s=createGame(4,rng(e))
   s.pawns=[lane[6],lane[6],lane[0],42]
   const m=insert(s,e)
   assert.deepEqual(m.pawns,[lane[0],lane[0],lane[1],42])
   assert.deepEqual(m.spare,s.board[lane[6]])
   assert.equal(m.board[lane[0]].id,s.spare.id)
   assert.throws(()=>insert(m,e))
   const next=move(m,lane[0])
   assert.throws(()=>insert(next,(e+6)%12))
   assert.equal(next.player,1)
   assert.deepEqual(next.history[0].route,[lane[0]])
   assert.equal(next.history[0].entry,e)
   for(const [i,t] of s.board.entries())if(t.id<49)assert.deepEqual(m.board[i],t)
 })
})
test('14 cases accessibles du schéma de référence et aucun saut de ligne',()=>{
 const board=[6,12,14,10,14,10,12,6,11,12,5,3,11,11,7,6,7,11,11,10,13,5,3,12,12,6,14,12,7,10,11,5,13,3,13,3,10,9,6,5,6,6,3,5,11,10,11,11,9].map(b=>({b}))
 const p=paths(board,39)
 assert.deepEqual([...p.keys()].sort((a,b)=>a-b),[25,26,27,32,33,34,39,40,41,44,45,46,47,48])
 assert.deepEqual(p.get(44),[39,46,45,44])
 assert.equal(paths(Array(49).fill({b:10}),6).size,7)
})
test('pas de victoire avant le retour, pas de déplacement à travers un mur',()=>{
 const s=insert(createGame(2,rng(143)),0)
 s.decks[0]=[s.board[2].prize]
 s.pawns[0]=2
 const m=move(s,2)
 assert.equal(m.winner,null)
 assert.equal(m.decks[0].length,0)
 m.player=0;m.phase='move';m.pawns[0]=42
 assert.equal(objective(m),42)
 assert.throws(()=>move(m,54))
 assert.equal(move(m,42).winner,0)
})
test('une IA ne dépend pas des piles secrètes des autres participants',()=>{
 for(const difficulty of [0,1,2,3]){
   const s=createGame(3,rng(2),{difficulty})
   const action=choose(s,s.decks[0][0])
   s.decks[1].reverse()
   s.decks[2].reverse()
   assert.deepEqual(choose(s,s.decks[0][0]),action)
 }
})
test('compatibilité des parties V1 et contrôle des paramètres',()=>{
 const legacy=createGame(3,rng(9))
 delete legacy.difficulty
 delete legacy.quota
 assert(validate(legacy))
 assert(!validate({...legacy,quota:3}))
 assert(!validate({...legacy,difficulty:4}))
 assert.throws(()=>createGame(2,rng(5),{difficulty:-1}))
})
test('en difficile, éviter une victoire adverse possible au tour suivant',()=>{
 const s=createGame(2,rng(4),{difficulty:2})
 s.pawns[1]=12
 s.decks[1]=[]
 function canReturn(defend){
   const plan=choose(s,s.decks[0][0],defend)
   const reply=move(insert(s,plan.entry,plan.b),plan.dest)
   return choose({...reply,difficulty:1},undefined).dest===homes[1]
 }
 assert.equal(canReturn(false),true)
 assert.equal(canReturn(true),false)
})
test('parties rapides à trois trésors et retour au camp aux quatre niveaux',()=>{
 for(const difficulty of [0,1,2,3])for(const count of [2,3,4])for(let i=0;i<5;i++){
   let s=createGame(count,rng(32+i),{difficulty,quick:true})
   s.profiles=[0,1,2]
   assert.equal(s.quota,3)
   assert.equal(new Set(s.decks.flat()).size,3*count)
   while(s.phase!=='end'&&s.turn<=220){
     const plan=choose(s,s.decks[s.player][0],!s.decks[(s.player+1)%count].length)
     s=move(insert(s,plan.entry,plan.b),plan.dest)
     assert(validate(s))
   }
   assert.equal(s.phase,'end')
   assert.equal(s.pawns[s.winner],homes[s.winner])
   assert.deepEqual(s.decks[s.winner],[])
 }
})
test('90 parties complètes, reprise à chaque demi-tour, avec 2 à 4 pions',()=>{
 for(const n of [2,3,4])for(let i=0;i<30;i++){
   let s=createGame(n,rng(i+5))
   while(s.phase!=='end'&&s.turn<=300){
     const choice=choose(s,s.decks[s.player][0])
     assert.notEqual(choice.entry,s.blocked)
     const pushed=insert(s,choice.entry,choice.b)
     pushed.planned=choice.dest
     const resumed=JSON.parse(JSON.stringify(pushed))
     assert(validate(resumed))
     s=move(resumed,resumed.planned)
   }
   assert.equal(s.phase,'end')
   assert.equal(s.pawns[s.winner],homes[s.winner])
   assert.equal(s.decks[s.winner].length,0)
   assert(validate(s))
 }
})
