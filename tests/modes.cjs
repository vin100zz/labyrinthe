const {chromium}=require('playwright')
const assert=require('node:assert/strict')
process.env.PORT='4387'
process.env.TEST_GITHUB_PAGES='1'
;(async()=>{
  await import('../server.mjs')
  const browser=await chromium.launch({channel:'chrome'})
  const errors=[]
  const url='http://127.0.0.1:4387/labyrinthe/'
  for(const mode of ['classic','clock','puzzle','free','fog','race','zen','express']){
    const ctx=await browser.newContext({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
    const p=await ctx.newPage()
    if(mode==='clock')await p.clock.install()
    p.setDefaultTimeout(5000)
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    await p.goto(url)
    await p.waitForSelector('#offline.ready')
    if(mode==='classic'){
      const cached=await p.evaluate(async()=>Array.from(await (await caches.open((await caches.keys())[0])).keys(),req=>req.url))
      assert.equal(cached.filter(u=>u.endsWith('.mp3')).length,10)
      assert(cached.includes(url+'assets/realms.webp'))
    }
    await ctx.setOffline(true)
    const click=selector=>p.locator(selector).first().click()
    const act=name=>click('[data-act="'+name+'"]:visible')
    await click('#play')
    await p.selectOption('#mode',mode)
    const world=['zen','classic','clock','puzzle','free'].indexOf(mode)
    if(world>=0){
      if(mode==='classic')await click('[data-level="3"]')
      await act('custom')
      if(mode==='classic')await p.screenshot({path:'tests/rendus-temporaires/themes.png'})
      await click('button[data-world="'+world+'"]')
      if(mode==='classic'){
        await click('[data-tab="hero"]')
        await click('[data-avatar="2"]')
        await click('[data-color="3"]')
        await click('[data-tab="board"]')
        await p.selectOption('[data-profile="0"]','2')
        await p.selectOption('#amount','4')
        await p.fill('#code','test16')
      }
      await act('options')
    }
    await act('launch')
    await p.waitForSelector('.arrow')
    const state=()=>p.evaluate(async()=>{
      const {load}=await import('./storage.mjs')
      return load()
    })
    const start=await state()
    if(world>=0){
      assert.equal(start.theme,world)
      await p.screenshot({path:'tests/rendus-temporaires/realm'+world+'.png'})
    }
    assert.equal(start.mode,mode)
    assert.equal(start.pawns.length,['clock','zen','puzzle'].includes(mode)?1:4)
    if(mode==='free'){await act('list');await act('close')}
    if(mode==='clock'){
      await p.waitForTimeout(1100)
      await act('pause')
      const remaining=(await state()).remaining
      assert(remaining<299100&&remaining>295000)
      await p.waitForTimeout(500)
      assert.equal((await state()).remaining,remaining)
      await act('close')
    }
    if(mode==='classic'){
      assert.equal(start.difficulty,3)
      assert.equal(start.profiles[0],2)
      assert.equal(start.avatar,2)
      assert.equal(start.color,3)
      assert.equal(start.quota,4)
      assert.equal(start.code,'TEST16')
      await act('zoom')
      assert(await p.locator('#viewport.large').count())
      await act('zoom')
      await p.locator('#spare').tap()
      await p.waitForSelector('#rotator:not([inert])')
      assert.notEqual((await state()).spare.b,start.spare.b)
      await p.locator('#spare').dragTo(p.locator('[data-entry="1"]'))
      await p.waitForSelector('#action:enabled')
      assert.equal((await state()).entry,1)
      assert.deepEqual((await state()).board,start.board)
    }else await click('[data-entry="1"]')
    await click('#action')
    await click('.cell')
    await click('#action')
    if(mode==='puzzle'){
      await click('.arrow:enabled')
      await click('#action')
      await click('.cell')
      await click('#action')
      await p.waitForSelector('#dialog[open]')
      assert.equal((await state()).phase,'end')
      await act('again')
      await p.waitForSelector('.arrow')
      const replay=await state()
      assert.deepEqual(replay.board,start.board)
      assert.deepEqual(replay.decks,start.decks)
      assert.equal(replay.code,start.code)
    }else{
      await p.waitForSelector('#step:has-text("IA"), .arrow')
      await act('pause')
      await act('history')
      await p.waitForSelector('.moveLog')
      if(mode==='clock'){
        await act('close')
        await p.clock.fastForward(301000)
        await p.waitForSelector('#modalTitle:has-text("Temps écoulé")')
        assert.equal((await state()).remaining,0)
      }
    }
    await ctx.close()
    console.log(mode,'OK')
  }
  await browser.close()
  assert.deepEqual(errors,[])
  process.exit(0)
})().catch(err=>{console.error(err);process.exit(1)})
