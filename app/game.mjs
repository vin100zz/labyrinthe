import {createGame,validate,names,prizes,coord,paths,laneName,rotate,insert,move,choose,objective,levels} from './engine.mjs'
import {paint,slide,walk,celebrate,ready,paints} from './board.mjs'
import {prefs,toggle,unlockSound,cue,music} from './feedback.mjs'
import {load,save} from './storage.mjs'
import {modes,solo,targets,goals,styles,skin,boardRandom} from './engine.mjs'

const $=id=>document.getElementById(id)
const dialog=$('dialog')
const btn=(a,t,c='key')=>`<button class="${c}" data-act="${a}">${t}</button>`
const img=(id,alt='',cls='')=>`<img src="assets/${id}.webp" alt="${alt}" class="${cls}">`
const hero=p=>img('hero'+skin(p,game?.avatar),names[p])
const previewHero=p=>img('hero'+skin(p,avatar),names[p])
const compact=matchMedia('(max-height:830px) and (max-width:1024px) and (orientation:portrait), (max-height:560px)')
const opponents=n=>n===1?'Solo':n===2?'1 adversaire IA':(n-1)+' adversaires IA'
const caption=(num,text)=>`<b>${num}</b>${text}`
const progress=(p=0)=>game.mode==='clock'?String(game.collected??0):(game.quota-game.decks[p].length)+'/'+game.quota
let game=null, playing=false, busy=false, timer, toastTimer, draft=4, modal='', conflict=false
let difficulty=1,mode='classic'
const worlds=['Château enchanté','Temple perdu','Forteresse de glace','Donjon volcanique','Pyramide antique']
let theme=0
let profiles=[0,1,2]
let avatar=0,color=0,amount,code='',section='world'
const quotaLimit=()=>solo(mode)?24:24/draft
const fixedAmount=()=>['clock','express','puzzle'].includes(mode)
const defaultAmount=()=>mode==='express'?3:solo(mode)?6:24/draft
const codeTag=()=>game.code?`<p class="boardCode">Code du plateau <b>${game.code}</b></p>`:''
const modeName=s=>modes[s.mode][0]
const outcome=s=>s.winner===0?'Victoire !':s.mode==='clock'?'Temps écoulé':s.mode==='puzzle'?'Défi manqué':names[s.winner]+' gagne !'
const timeLabel=ms=>Math.floor(Math.ceil(ms/1000)/60)+':'+String(Math.ceil(ms/1000)%60).padStart(2,'0')
let tickStart=null,clockTimer
function tick(stop=false){
  if(tickStart===null)return
  const now=performance.now(),previous=game.remaining
  const remaining=Math.max(0,previous-(now-tickStart))
  tickStart=stop?null:now
  game={...game,remaining}
  if(stop||!remaining)clearInterval(clockTimer)
  const clock=$('clock')
  if(clock)clock.textContent=timeLabel(remaining)
  if(!remaining){
    tickStart=null
    commit({...game,phase:'end',winner:null}).then(render)
  }else if(stop||Math.floor(previous/5000)!==Math.floor(remaining/5000))commit(game)
}
function startClock(){
  if(tickStart!==null||!playing||busy||modal||document.hidden||game.mode!=='clock'||game.phase==='end')return
  tickStart=performance.now()
  clockTimer=setInterval(tick,200)
}
const speedLabel=()=>prefs.fast?'Vitesse normale':'Accélérer les IA'
const speedFactor=p=>p&&prefs.fast ? .28 : 1
let installPrompt,offlineReady=false,registration
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
const portable=location.protocol==='file:'
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))

function warning(msg){
  $('storageWarning').hidden=!msg
  $('storageWarning').textContent=msg
}
function message(text,ms=1550){
  clearTimeout(toastTimer)
  $('toast').hidden=!text
  $('toast').textContent=text
  if(text)toastTimer=setTimeout(()=>$('toast').hidden=true,ms)
}
async function commit(next){
  if(conflict)return false
  game=next
  try{
    await save(next)
    warning('')
  }catch(error){
    if(error?.message==='conflict'){
      conflict=true
      show('conflict')
      return false
    }
    warning('Sauvegarde indisponible. Garde cette page ouverte.')
  }
  return true
}
function menu(){
  tick(true)
  music(false)
  document.body.dataset.world=game?.theme??0
  zoomBoard(false)
  clearTimeout(timer)
  playing=false
  message('')
  document.body.classList.remove('playing')
  $('game').hidden=$('pause').hidden=true
  $('home').hidden=false
  const resume=game&&game.phase!=='end'
  $('new').hidden=!resume
  $('play').textContent=resume?'Reprendre':'Jouer'
  $('subtitle').textContent=resume?modeName(game)+' · '+(solo(game.mode)?opponents(1):levels[game.difficulty])+' · '+progress()+' trésors':'8 modes · En solo ou contre 1 à 3 IA'
}
function enter(){
  document.body.dataset.world=game.theme??0
  music(true,game.theme)
  playing=true
  document.body.classList.add('playing')
  $('home').hidden=true
  $('game').hidden=$('pause').hidden=false
  render()
}
function render(){
  if(!playing||busy)return
  clearTimeout(timer)
  const s=game,p=s.player,ai=p!==0,end=s.phase==='end',push=s.phase==='insert'
  const id=s.decks[0][0],title=prizes[id]||'Retour au camp'
  $('hud').innerHTML=`<div class="turn">${hero(p)}<div><div class="caps">${end?'Fin':ai?'Tour IA':'À toi de'}</div><div class="title">${end?'Partie':ai?names[p]:'jouer !'}</div></div></div>
    <div class="quest ${title.length>9?'long':''}">${id===undefined?hero(0):img('item'+id)}<div><div class="caps">Ton objectif</div><div class="title">${title}</div></div></div>`
  if(s.mode==='free'&&s.decks[0].length){
    $('hud').querySelector('.quest').innerHTML=`<button data-act="list" class="treasureList" aria-label="Voir mes trésors">${s.decks[0].slice(0,3).map(i=>img('item'+i)).join('')}<span>×${s.decks[0].length}</span></button>`
  }
  if(s.mode==='clock')$('hud').querySelector('.turn>div').innerHTML='<div class="caps">Temps</div><div class="title" id="clock">'+timeLabel(s.remaining)+'</div>'
  if(s.mode==='puzzle')$('hud').querySelector('.turn>div').innerHTML='<div class="caps">Poussée</div><div class="title">'+Math.min(s.turn,2)+' / 2</div>'
  $('scores').innerHTML=s.pawns.map((_,i)=>`<div class="score ${p===i?'active':''}" aria-label="${names[i]} ${progress(i)} trésors">${hero(i)}<div><b>${i?'IA':solo(s.mode)?modeName(s):'Toi'}${i?' <small>'+names[i]+'</small>':''}</b>${progress(i)}</div></div>`).join('')
  $('rotator').hidden=!push
  $('spare').tabIndex=ai?-1:0
  for(const button of $('rotator').querySelectorAll('button'))button.hidden=ai
  $('stay').hidden=push||ai||end
  const action=$('action')
  action.dataset.act=ai&&!end?'speed':'action'
  action.disabled=false
  action.classList.toggle('go',!ai||end)
  if(end){
    $('step').textContent=outcome(s)
    $('hint').textContent='Partie terminée'
    action.textContent='Résultats'
  }else if(ai){
    $('step').innerHTML=caption('IA '+p+'/'+(s.pawns.length-1),names[p]+(push?' insère une tuile':' se déplace'))
    const steps=push?0:paths(s.board,s.pawns[p]).get(s.planned).length-1
    $('hint').textContent=push?'Choix de la flèche…':steps===0?names[p]+' reste sur place':
      steps+' case'+(steps>1?'s':'')+' · '+(prizes[s.board[s.planned].prize]||coord(s.planned))
    action.textContent=speedLabel()
  }else if(push){
    $('step').innerHTML=caption('1/2','Insère la tuile')
    $('hint').textContent=s.entry===null?(objective(s)===-1?'Ton trésor est sur la tuile à insérer !':'Touche ou glisse la tuile sur une flèche.'):(prefs.preview?'Aperçu · ':'')+laneName(s.entry)
    action.disabled=s.entry===null
    action.textContent=compact.matches?'Insérer':'Insérer la tuile'
  }else{
    const n=s.selected,routes=paths(s.board,s.pawns[0]),stuck=routes.size===1,target=targets(s)
    $('step').innerHTML=caption('2/2','Déplace ton pion')
    const hint=$('hint')
    if(target.includes(n))hint.textContent=id===undefined?'Retour au camp !':'Trésor en vue · '+prizes[s.board[n].prize]
    else if(stuck)hint.textContent='Pas de sortie. Ton pion reste ici.'
    else if(n!==null)hint.textContent=n===s.pawns[0]?'Ton pion reste sur place.':'Destination · '+(prizes[s.board[n].prize]||coord(n))
    else if(prefs.aids&&target.some(i=>routes.has(i)))hint.textContent='Ton objectif est accessible !'
    else hint.textContent=target.every(i=>i===-1)?'Ton trésor est dans la réserve.':prefs.aids?'Choisis une case reliée en rose.':'Choisis une case reliée à ton pion.'
    action.disabled=n===null
    if(stuck)$('stay').hidden=true
    action.textContent=stuck?'Terminer mon tour':n===null?'Choisis une case':n===s.pawns[0]?'Confirmer':'Aller ici'
  }
  paint(s,!ai&&!end)
  startClock()
  if(end&&!modal)show('end')
  else if(ai)schedule()
}
function schedule(){
  clearTimeout(timer)
  if(!playing||busy||modal||document.hidden||game.player===0||game.phase==='end')return
  timer=setTimeout(bot,prefs.fast?65:game.phase==='move'?700:470)
}
async function transact(fn){
  if(busy||conflict)return
  if(tickStart!==null){tick(true);if(game.phase==='end')return}
  busy=true
  clearTimeout(timer)
  $('targets').inert=$('rotator').inert=true
  $('action').disabled=$('action').dataset.act!=='speed'
  $('stay').disabled=true
  try{await fn()}
  catch(error){console.error(error);message('Action interrompue. Vérifie le plateau.')}
  finally{
    busy=false
    $('targets').inert=$('rotator').inert=false
    $('stay').disabled=false
    render()
  }
}
async function pushTile(before,plan){
  const next=insert(before,plan.entry,plan.b)
  if(!before.player&&paths(next.board,next.pawns[0]).size===1)next.selected=next.pawns[0]
  next.planned=plan.dest??null
  $('hint').textContent=laneName(plan.entry)
  if(!await commit(next))return
  cue('push',!before.player)
  await slide(before,next,speedFactor(before.player))
}
async function movePawn(before,dest){
  const next=move(before,dest)
  if(!await commit(next))return
  await walk(before,dest,speedFactor(before.player))
  if(next.winner===0)cue('win')
  if(next.last.prize!==null&&next.winner===null){
    cue('found',!before.player)
    const who=before.player?names[before.player]+' · ':'Trésor trouvé · '
    message(who+prizes[next.last.prize]+' !',before.player&&prefs.fast?680:1500)
    await celebrate(next,dest,speedFactor(before.player))
  }
}
function bot(){
  if(!playing||modal||document.hidden||!game.player||game.phase==='end')return
  transact(async()=>{
    const s=game
    if(s.phase==='insert'){
      const rival=(s.player+1)%s.pawns.length
      const plan=choose(s,goals(s),!s.decks[rival].length)
      const oriented={...s,entry:plan.entry,spare:{...s.spare,b:plan.b}}
      paint(oriented,false)
      $('hint').textContent=laneName(plan.entry)
      await wait(prefs.fast?60:580)
      if(!playing||modal||document.hidden)return
      await pushTile(oriented,plan)
    }else{
      await movePawn(s,s.planned)
    }
  })
}
function switches(speedOnly=false){
  const options=[['fast','Tours IA rapides']]
  if(!speedOnly){
    options.push(['preview','Aperçu des poussées'],['aids','Aides visuelles'],['music','Musique'],['sound','Bruitages'])
    if(navigator.vibrate)options.push(['haptic','Vibrations'])
  }
  return options.map(([key,label])=>`<button class="switch" role="switch" aria-checked="${prefs[key]}" data-pref="${key}">${label}<span></span></button>`).join('')
}
function setup(open=true){
  theme=game?.theme??0
  avatar=game?.avatar??0
  color=game?.color??0
  amount=game?.quota
  code=''
  section='world'
  profiles=[0,1,2].map((v,i)=>game?.profiles?.[i]??v)
  draft=game?.pawns.length>1?game.pawns.length:4
  difficulty=game?.difficulty??1
  mode=game?.mode??'classic'
  if(open)show('setup')
}
function show(kind){
  tick(true)
  clearTimeout(timer)
  message('')
  modal=kind
  let body='',actions='',title=''
  const close=btn('close','Fermer','flat')
  if(kind==='setup'){
    title='Partie solo'
    const alone=solo(mode)
    const total=amount??defaultAmount()
    body=`<div class="configuration">
    <select id="mode" aria-label="Mode de jeu">${Object.entries(modes).map(([id,[label]])=>`<option value="${id}" ${id===mode?'selected':''}>${label}</option>`).join('')}</select>
    <p class="strategy">${modes[mode][1]}</p>
    <div class="versus">${previewHero(0)}${alone?'':' VS '+names.slice(1,draft).map((_,i)=>previewHero(i+1)).join('')}</div>
    ${alone?'':`<div class="rivals">
    <div class="caps">Adversaires IA</div>
    <div class="choices">${[2,3,4].map(n=>`<button data-count="${n}" class="key" aria-pressed="${n===draft}" aria-label="${opponents(n)}">${n-1}</button>`).join('')}</div>
    <div class="caps">Difficulté</div>
    <div class="choices">${levels.map((level,i)=>`<button data-level="${i}" class="key" aria-pressed="${i===difficulty}">${level}</button>`).join('')}</div>
    ${switches(true)}</div>`}
    <button class="customize" data-act="custom">${['clock','puzzle'].includes(mode)?'':total+' trésor'+(total>1?'s':'')+' · '}Personnaliser ›</button></div>`
    actions=btn('launch','Commencer','key go')+btn('close','Annuler','flat')
  }else if(kind==='custom'){
    title='Personnaliser'
    body=`<div class="tabs">${[['world','Univers'],['hero','Héros'],['board','Partie']].map(([id,label])=>`<button data-tab="${id}" aria-pressed="${section===id}">${label}</button>`).join('')}</div>`
    if(section==='world')body+=`<div class="worlds">${worlds.map((title,i)=>`<button data-world="${i}" aria-pressed="${theme===i}"><span>${title}</span></button>`).join('')}</div>`
    if(section==='hero'){
      body+='<div class="caps">Personnage</div><div class="picks">'+['Archer','Chevalier','Mage','Sorcier'].map((name,i)=>`<button data-avatar="${i}" aria-pressed="${avatar===i}">${img('hero'+i,name)}</button>`).join('')+'</div>'
      body+='<div class="caps">Couleur du camp et du socle</div><div class="picks">'+['Vert','Rouge','Jaune','Bleu'].map((name,i)=>`<button data-color="${i}" aria-label="${name}" aria-pressed="${color===i}"><span style="background:${paints[i]}"></span></button>`).join('')+'</div>'
    }
    if(section==='board'){
      if(!fixedAmount())body+=`<label class="field">Trésors par joueur<select id="amount">${Array.from({length:quotaLimit()},(_,i)=>`<option ${i+1===(amount??defaultAmount())?'selected':''}>${i+1}</option>`).join('')}</select></label>`
      body+=`<label class="field">Code du plateau<input id="code" maxlength="16" value="${code}" placeholder="Aléatoire" autocomplete="off" spellcheck="false"></label><p class="strategy">Même code, même plateau initial. Lettres A à Z et chiffres.</p>`
      if(!solo(mode))body+='<div class="caps">Style des adversaires</div>'+profiles.slice(0,draft-1).map((current,i)=>`<label class="profile">${previewHero(i+1)}${names[i+1]}<select data-profile="${i}">${styles.map((style,id)=>`<option value="${id}" ${current===id?'selected':''}>${style}</option>`).join('')}</select></label>`).join('')
    }
    actions=btn('options','Valider','key go')
  }else if(kind==='list'){
    title='Tes trésors'
    body='<div class="allPrizes">'+game.decks[0].map(id=>'<div>'+img('item'+id)+prizes[id]+'</div>').join('')+'</div>'
    actions=btn('close','Continuer','key go')
  }else if(kind==='settings'){
    title='Réglages'
    body=`<div class="settings">${switches()}</div><p>Labyrinthe · v1.6.0</p>`
    actions=btn('close','Terminé','key go')
  }else if(kind==='replace'){
    title='Remplacer la partie ?'
    body=`<p>Tu as trouvé ${progress()} trésors. La nouvelle partie remplacera ta sauvegarde.</p>`
    actions=btn('begin','Nouvelle partie','key go')+btn('close','Garder ma partie','flat')
  }else if(kind==='rules'){
    title='Comment jouer ?'
    body=`<div class="explain"><p>${playing?modeName(game)+' · '+modes[game.mode][1]:'Choisis un mode pour jouer seul ou contre les IA.'}</p>
    <p>Ton camp est en bas à gauche. Touche la tuile pour la tourner. Glisse-la sur une flèche ou touche la flèche. Vérifie l’aperçu puis confirme. La croix interdit d’inverser la poussée précédente.</p>
    <p>Choisis une case reliée ou reste sur place. Termine sur la cible pour la récupérer. La loupe agrandit le plateau. Ajuste les aides dans la pause.</p></div>`
    actions=btn('close','Compris','key go')
  }else if(kind==='pause'){
    title='Pause'
    body=`<p>${modeName(game)} · ${solo(game.mode)?'Solo':levels[game.difficulty]} · ${progress()} trésors</p><div class="settings">${switches()}</div><p>${$('storageWarning').hidden?'Sauvegarde automatique sur cet appareil':'Sauvegarde indisponible'}</p>`
    body+=codeTag()
    actions=btn('close','Continuer','key go')+(game.last?btn('history','Derniers coups'):'')+btn('setup','Nouvelle partie')+btn('menu','Accueil','flat')
  }else if(kind==='history'){
    title='Derniers coups'
    body=(game.history||[game.last]).map(m=>`<div class="moveLog">${hero(m.player)}<div><strong>${names[m.player]} · ${laneName(m.entry)}</strong><br>${m.route?.length===1?'Sur place · ':''}${(m.route||[m.dest]).map(coord).join(' → ')}${m.prize==null?'':' · '+prizes[m.prize]+' trouvé'}</div></div>`).join('')
    actions=btn('pause','Retour')+btn('close','Continuer','flat')
  }else if(kind==='end'){
    title=outcome(game)
    const result=game.mode==='puzzle'?(game.winner===0?'Objectif atteint !':'Les deux poussées sont utilisées.') :
      game.mode==='clock'?'Fin du contre-la-montre.':game.mode==='race'?'La course est terminée.':
      (game.winner===0?'Tu as':'Ton adversaire a')+' retrouvé tous les trésors et rejoint le camp.'
    body=img('hero'+skin(game.winner??0,game.avatar),'','portrait')+`<p>${result}</p><p>Ton score · ${progress()} trésors</p>`+codeTag()
    actions=(game.code?btn('again','Rejouer ce plateau','key go'):'')+btn('setup','Nouvelle partie')+btn('menu','Accueil','flat')
  }else if(kind==='conflict'){
    title='Partie ouverte ailleurs'
    body='<p>Une autre fenêtre a avancé dans la partie. Recharge pour retrouver la dernière sauvegarde.</p>'
    actions=btn('reload','Recharger','key go')
  }else if(kind==='install'&&portable){
    title='Version autonome'
    body='<p>Le jeu complet est inclus dans ce fichier. Pour installer la PWA sur ce PC, ouvre Jouer.cmd depuis le dossier du projet.</p><p>Chaque version a sa propre sauvegarde locale.</p>'
    actions=btn('close','Compris','key go')
  }else if(kind==='install'){
    title=standalone()?'Mode hors ligne':'Installer le jeu'
    body=`<p>${offlineReady?'Le jeu complet est en cache. Tu peux jouer en mode avion.':'Laisse le jeu ouvert avec une connexion jusqu’à voir « Prêt hors ligne ».'}</p>`
    if(!standalone())body+=`<p>Sur iPhone ou iPad, ouvre le jeu dans Safari puis choisis Partager et Sur l’écran d’accueil.</p><p>Sur Android ou ordinateur, utilise Installer dans le menu du navigateur si disponible.</p>`
    body+='<p>Après installation, ouvre le jeu connecté une première fois. Les sauvegardes restent sur cet appareil.</p>'
    actions=(!standalone()&&installPrompt?btn('installNow','Installer','key go'):'')+(!offlineReady?btn('retry','Réessayer'):'')+close
  }
  dialog.innerHTML=`<h2 id="modalTitle">${title}</h2>${body}${actions}`
  dialog.setAttribute('aria-labelledby','modalTitle')
  if(!dialog.open)dialog.showModal()
  else dialog.querySelector('[aria-pressed=true], button')?.focus({preventScroll:true})
  if(kind==='end'&&game.winner===0&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    dialog.querySelector('.portrait').animate([{transform:'scale(.55) rotate(-17deg)'},{transform:'scale(1.22) rotate(9deg)'},{transform:'none'}],{duration:680})
    for(let i=0;i<60;i++){
      const piece=document.createElement('i')
      piece.className='confetti'
      piece.style.left=(i*37%100)+'%'
      piece.style.background=['#f95a93','#ffde32','#67fcf5','#9dff53'][i%4]
      dialog.append(piece)
      const anim=piece.animate([{transform:'translateY(0)'},{transform:'translateY(280px) rotate(620deg)',opacity:0}],{delay:i*21,duration:950+(i%7)*114,fill:'both'})
      anim.onfinish=()=>piece.remove()
    }
  }
}
function dismiss(){
  if(modal==='pause'&&$('action').dataset.act==='speed')$('action').textContent=speedLabel()
  modal=''
  dialog.close()
  if(playing&&!busy&&game.phase!=='end')render()
  else schedule()
}
async function newGame(){
  playing=false
  dismiss()
  await transact(async()=>{
    const seed=code||Math.floor(Math.random()*36**7).toString(36).toUpperCase().padStart(7,'0')
    const fresh=createGame(draft,boardRandom(seed),{difficulty,mode,amount})
    if(await commit({...fresh,theme,avatar,color,code:seed,profiles:profiles.slice(0,draft-1)}))enter()
  })
}
function act(action){
  if(action==='reload'){location.reload();return}
  if(action==='speed'){
    toggle('fast')
    $('action').textContent=speedLabel()
    schedule()
    return
  }
  if(busy&&action!=='pause'&&action!=='rules'&&action!=='install'&&action!=='close')return
  switch(action){
    case 'zoom':zoomBoard(!$('viewport').classList.contains('large'));break
    case 'start':if(game&&game.phase!=='end')enter();else setup();break
    case 'setup':setup();break
    case 'again':setup(false);code=game.code;newGame();break
    case 'options':show('setup');break
    case 'launch':if(game&&game.phase!=='end')show('replace');else newGame();break
    case 'begin':newGame();break
    case 'menu':menu();dismiss();break
    case 'close':dismiss();break
    case 'action':
      if(game.phase==='end')show('end')
      else if(game.phase==='insert'&&game.entry!==null)transact(()=>pushTile(game,{entry:game.entry,b:game.spare.b}))
      else if(game.phase==='move'&&game.selected!==null)transact(()=>movePawn(game,game.selected))
      break
    case 'left': case 'right':{
      cue('turn')
      const angle=action==='left'?-1:1
      transact(async()=>{
        await commit({...game,spare:{...game.spare,b:rotate(game.spare.b,angle)}})
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
          $('spare').animate([{transform:'rotate('+(-angle*90)+'deg)'},{transform:'rotate(0)'}],{duration:175})
      })
      break
    }
    case 'stay':transact(()=>commit({...game,selected:game.pawns[0]}));break
    case 'installNow':installPrompt?.prompt();installPrompt=null;dismiss();break
    case 'retry':dismiss();prepare();break
    default:show(action)
  }
}
function zoomBoard(on){
  const v=$('viewport')
  v.classList.toggle('large',on)
  $('zoom').setAttribute('aria-pressed',String(on))
  if(on){
    const i=game.pawns[0]
    v.scrollLeft=v.scrollWidth*((i%7)+1)/8-v.clientWidth/2
    v.scrollTop=v.scrollHeight*(Math.floor(i/7)+1)/8-v.clientHeight/2
  }
}
let drag=null
const spareEl=$('spare')
spareEl.onkeydown=e=>{
  if(!game.player&&['Enter',' '].includes(e.key)){e.preventDefault();act('right')}
}
spareEl.onpointerdown=e=>{
  if(busy||modal||game.player||game.phase!=='insert'||!e.isPrimary||e.button!==0)return
  unlockSound()
  spareEl.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,entry:null}
}
spareEl.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.ghost){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return
    const ghost=document.createElement('canvas')
    ghost.width=ghost.height=200
    ghost.getContext('2d').drawImage(spareEl,0,0)
    ghost.className='dragTile'
    document.body.append(ghost)
    drag.ghost=ghost
  }
  drag.ghost.style.left=e.clientX+'px'
  drag.ghost.style.top=e.clientY+'px'
  const a=document.elementFromPoint(e.clientX,e.clientY)?.closest('.arrow:not(:disabled)')
  const entry=a?Number(a.dataset.entry):null
  if(entry!==drag.entry){
    drag.entry=entry
    paint({...game,entry})
    $('hint').textContent=a?laneName(entry):'Dépose la tuile sur une flèche.'
  }
}
function releaseTile(e){
  if(!drag||drag.id!==e.pointerId)return
  const {entry,ghost}=drag
  drag=null
  ghost?.remove()
  if(busy||modal||e.type!=='pointerup')return render()
  if(!ghost)act('right')
  else if(entry!==null)transact(()=>commit({...game,entry}))
  else render()
}
spareEl.onpointerup=spareEl.onlostpointercapture=releaseTile
dialog.addEventListener('input',e=>{
  if(e.target.id==='code'){
    code=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16)
    e.target.value=code
  }
})
dialog.addEventListener('change',e=>{
  if(e.target.id==='amount')amount=Number(e.target.value)
  if(e.target.hasAttribute('data-profile'))profiles[Number(e.target.dataset.profile)]=Number(e.target.value)
  if(e.target.id==='mode'){
    mode=e.target.value
    amount=undefined
    show('setup')
    $('mode').focus({preventScroll:true})
  }
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  const key=b.dataset.pref
  if(key){
    toggle(key)
    b.setAttribute('aria-checked',String(prefs[key]))
  }
  unlockSound()
  if(key==='music')music(playing,game?.theme)
  if(!['left','right','action'].includes(b.dataset.act))cue(key==='haptic'?'turn':'tap')
  if(key)return
  if(b.dataset.act)act(b.dataset.act)
  else if(modal==='custom'){
    if(b.dataset.tab){
      section=b.dataset.tab
      show('custom')
      return
    }
    if(b.dataset.world)theme=Number(b.dataset.world)
    if(b.dataset.avatar)avatar=Number(b.dataset.avatar)
    if(b.dataset.color)color=Number(b.dataset.color)
    for(const choice of b.parentElement.querySelectorAll('button'))choice.setAttribute('aria-pressed',String(choice===b))
  }
  else if(modal==='setup'){
    const option=Object.keys(b.dataset)[0]
    if(option==='count'){draft=Number(b.dataset.count);amount=undefined}
    if(option==='level')difficulty=Number(b.dataset.level)
    show('setup')
    dialog.querySelector('[data-'+option+'][aria-pressed=true]').focus({preventScroll:true})
  }else if(!busy&&!modal&&game.player===0){
    const entry=Number(b.dataset.entry)
    const data=b.hasAttribute('data-entry')?{entry:entry===game.entry?null:entry}:{selected:Number(b.dataset.cell)}
    transact(()=>commit({...game,...data})).then(()=>{if(e.detail===0)$('action').focus({preventScroll:true})})
  }
})
dialog.oncancel=e=>{e.preventDefault();if(!conflict)act(modal==='end'?'menu':modal==='custom'?'options':'close')}
document.addEventListener('keydown',e=>{
  if(modal||!playing||busy)return
  if(e.key==='Escape'){show('pause');return}
  if(!game.player&&game.phase==='insert'&&(e.key==='r'||e.key==='R'))act(e.shiftKey?'left':'right')
  if(!e.key.startsWith('Arrow'))return
  const buttons=[...$('targets').querySelectorAll('button:not(:disabled)')]
  if(!buttons.length)return
  const n=buttons.indexOf(document.activeElement)
  const delta=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  buttons[n===-1?0:(n+delta+buttons.length)%buttons.length].focus({preventScroll:true})
  e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{music(playing,game?.theme);if(document.hidden){tick(true);clearTimeout(timer)}else{startClock();schedule()}})
window.addEventListener('pagehide',()=>tick(true))
window.addEventListener('pageshow',startClock)
compact.addEventListener('change',render)
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
window.addEventListener('appinstalled',()=>{$('installHome').hidden=true;installPrompt=null})
async function verifyCache(){
  const controller=navigator.serviceWorker?.controller
  if(!controller)return
  const channel=new MessageChannel()
  channel.port1.onmessage=e=>{
    offlineReady=e.data===true
    $('offline').classList.toggle('ready',offlineReady)
    $('offlineLabel').textContent=offlineReady?'Prêt hors ligne':'Cache incomplet'
    if(modal==='install')show('install')
    channel.port1.close()
  }
  controller.postMessage('check',[channel.port2])
}
async function prepare(){
  try{
    if(!('serviceWorker' in navigator))throw Error()
    registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    if(registration.installing&&!navigator.serviceWorker.controller){
      const installing=registration.installing
      installing.addEventListener('statechange',()=>{
        if(installing.state==='redundant'&&!offlineReady)$('offlineLabel').textContent='Cache incomplet'
      })
    }
    await navigator.serviceWorker.ready
    await verifyCache()
  }catch{
    $('offlineLabel').textContent='Hors ligne indisponible'
  }
}
navigator.serviceWorker?.addEventListener('controllerchange',verifyCache)
$('installHome').hidden=standalone()
if(portable){
  $('offline').classList.add('ready')
  $('offlineLabel').textContent='Jeu hors ligne'
  $('installHome').textContent='Comment installer la PWA ?'
}else prepare()
try{
  const snapshot=await load()
  if(snapshot&&validate(snapshot))game={mode:snapshot.quota===3?'express':'classic',difficulty:1,quota:24/snapshot.pawns.length,...snapshot}
  else if(snapshot)warning('Sauvegarde illisible sur cet appareil.')
}catch{warning('Sauvegarde indisponible. Garde cette page ouverte.')}
try{
  await ready
  menu()
  $('play').disabled=false
}catch{
  $('subtitle').textContent='Images indisponibles. Reconnecte-toi et recharge la page.'
}
