const {chromium}=require('playwright')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const port=process.env.PORT||'4362'
process.env.PORT=port
const url='http://127.0.0.1:'+port+(process.env.TEST_GITHUB_PAGES==='1'?'/labyrinthe/':'/')
;(async()=>{
 await import('../server.mjs')
 const {choose,rotate,validate}=await import('../app/engine.mjs')
 const profile=fs.mkdtempSync(process.cwd()+'/tests/pw-')
 const ctx=await chromium.launchPersistentContext(profile,{channel:process.env.BROWSER_CHANNEL||'chrome',hasTouch:true,viewport:{width:390,height:844}})
 const errors=[]
 const page=async()=>{
   const p=await ctx.newPage()
   p.setDefaultTimeout(7000)
   p.on('pageerror',err=>errors.push(err))
   await p.goto(url)
   await p.waitForSelector('#play:enabled')
   await p.waitForSelector('#offline.ready')
   return p
 }
 let p=await page()
 assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller.scriptURL),url+'sw.js')
 const client=await ctx.newCDPSession(p)
 const manifest=await client.send('Page.getAppManifest')
 assert.deepEqual(manifest.errors,[])
 const diagnostics=await client.send('Page.getInstallabilityErrors')
 console.log('Installation',diagnostics)
 assert.equal(diagnostics.installabilityErrors.length,0)
 const snapshot=()=>p.evaluate(()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open('labyrinthe-solo')
    req.onerror=reject
    req.onsuccess=()=>{
      const tx=req.result.transaction('session')
      const data=tx.objectStore('session').get('current')
      data.onsuccess=()=>{req.result.close();resolve(data.result.game)}
    }
 }))
 const tap=async sel=>{await p.locator(sel).first().click()}
 const wait=async sel=>{await p.waitForSelector(sel)}
 const act=a=>tap('[data-act="'+a+'"]:visible')
 const reload=async()=>{
   await p.close()
   p=await page()
   assert.equal(await p.locator('#play').textContent(),'Reprendre')
   await tap('#play')
 }
 await ctx.setOffline(true)
 await tap('#play');await tap('[data-count="4"]');await act('launch')
 await tap('[data-entry="1"]');await tap('#action')
 await wait('.cell')
 const m=await snapshot()
 assert.equal(m.phase,'move')
 await reload()
 await wait('.cell')
 assert.deepEqual(await snapshot(),m)
 await tap('.cell')
 await tap('#action')
 await wait('#step:has-text("IA")')
 await p.waitForFunction(()=>document.querySelector('#hint').textContent.includes('vers'))
 await p.waitForTimeout(425)
 const ai=await snapshot()
 assert.equal(ai.player,1)
 assert.equal(ai.phase,'move')
 await reload()
 await p.waitForSelector('#action:enabled')
 await tap('#action')
 await wait('.arrow')
 const resumed=await snapshot()
 assert.equal(resumed.turn,5)
 assert.equal(resumed.player,0)
 assert(validate(resumed))
 console.log('Reprise hors ligne pendant déplacement humain et tour IA OK')
 await p.emulateMedia({reducedMotion:'reduce'})
 for(let i=0;i<80;i++){
   await wait('.arrow, #dialog[open]')
   const g=await snapshot()
   if(g.phase==='end')break
   const plan=choose(g,g.decks[0][0])
   let b=g.spare.b
   while(b!==plan.b){
     await act('right')
     b=rotate(b)
     await p.waitForSelector('#rotator:not([inert])')
   }
   await tap('[data-entry="'+plan.entry+'"]')
   await tap('#action')
   await tap('[data-cell="'+plan.dest+'"]')
   await tap('#action')
 }
 const result=await snapshot()
 assert.equal(result.phase,'end')
 console.log('Partie terminée, coups',result.turn-1,'vainqueur',result.winner)
 await act('setup')
 await tap('[data-count="2"]')
 await act('launch')
 await wait('.arrow')
 assert.equal((await snapshot()).pawns.length,2)
 await act('pause');await act('setup')
 await tap('[data-count="3"]');await act('launch');await act('begin')
 await wait('.arrow')
 assert.equal((await snapshot()).pawns.length,3)
 assert.deepEqual(errors,[])
 console.log('Nouvelles parties hors ligne OK')
 await ctx.close()
 fs.rmSync(profile,{recursive:true,maxRetries:3})
 process.exit(0)
})().catch(err=>{console.error(err);process.exit(1)})
