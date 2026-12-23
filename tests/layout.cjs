const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {mkdirSync}=require('node:fs')
process.env.PORT='4384'
process.env.TEST_GITHUB_PAGES='1'
;(async()=>{
  await import('../server.mjs')
  mkdirSync('tests/rendus-temporaires',{recursive:true})
  const browser=await chromium.launch({channel:'chrome'})
  const page=await browser.newPage({hasTouch:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err))
  page.setDefaultTimeout(4000)
  await page.addInitScript(()=>{
    let seed=1
    Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
    window.effects={pulses:[],notes:0}
    Object.defineProperty(navigator,'vibrate',{value:pulse=>{
      window.effects.pulses.push(pulse)
      return true
    }})
    const oscillator=AudioContext.prototype.createOscillator
    AudioContext.prototype.createOscillator=function(){
      window.effects.notes++
      return oscillator.call(this)
    }
  })
  await page.goto('http://127.0.0.1:4384/labyrinthe/')
  await page.waitForSelector('#offline.ready')
  await page.click('#play')
  const sizes=[[320,568],[375,667],[390,844],[430,932],[844,390],[768,1024],[1280,800],[412,800],[360,740],[393,852],[1366,768]]
  async function checkLayout(stage){
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height})
      await page.evaluate(()=>document.fonts.ready)
      const metrics=await page.evaluate(()=>{
        const el=document.querySelector('dialog[open]')||document.documentElement
        return [el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight,document.querySelector('#board').getBoundingClientRect().top]
      })
      console.log(stage,width,metrics)
      if(metrics[0]>0||metrics[1]>1)errors.push([stage,width,metrics])
      await page.screenshot({path:'tests/rendus-temporaires/'+stage+width+'.png'})
    }
  }
  await page.click('[data-level="2"]')
  await page.selectOption('#mode','express')
  await page.click('[data-act="custom"]')
  await page.click('[data-tab="board"]')
  await page.fill('#code','LAB21')
  await page.click('[data-act="options"]')
  await checkLayout('setup')
  await page.click('[data-act="launch"]')
  await page.click('[data-entry="1"]')
  await checkLayout('board')
  await page.click('#action')
  await page.waitForSelector('.cell')
  await checkLayout('move')
  await page.setViewportSize({width:390,height:844})
  await page.click('.cell[aria-label*="Objectif"]')
  await page.click('#action')
  await page.waitForSelector('#toast:has-text("Trésor trouvé")')
  const {pulses,notes}=await page.evaluate(()=>window.effects)
  assert.deepEqual(pulses,[22,[18,50,35]])
  assert(notes>=6)
  await page.waitForTimeout(330)
  await page.screenshot({path:'tests/rendus-temporaires/collecte.png'})
  await page.waitForSelector('#step:has-text("IA")')
  await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('vers'))
  await page.screenshot({path:'tests/rendus-temporaires/ia.png'})
  assert.match(await page.locator('.score').first().textContent(),/1\/3/)
  await page.goto(pathToFileURL('Labyrinthe.html').href)
  await page.click('#settings')
  await page.click('[data-pref="sound"]')
  await page.click('[data-pref="haptic"]')
  await page.click('[data-act="close"]')
  const muted=await page.evaluate(()=>window.effects)
  await page.click('#play')
  await page.click('[data-act="launch"]')
  await page.waitForSelector('.arrow')
  await page.click('[data-act="right"]')
  assert.deepEqual(await page.evaluate(()=>window.effects),muted)
  assert.deepEqual(errors,[])
  await browser.close()
  process.exit(0)
})().catch(err=>{console.error(err);process.exit(1)})
