import {setup} from './playback.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'

const require=createRequire(import.meta.url)
const env=await setup()
const local=!process.env.MUSEUM_URL
const coffee='a.coffee[href="https://buymeacoffee.com/nearbycoder"][target="_blank"][rel="noopener noreferrer"]'
async function verifyCoffee(p){
  assert.equal(await p.locator(coffee).count(),1)
  assert.equal(await p.locator(coffee+' svg').count(),1)
  assert.ok((await p.locator(coffee).boundingBox()).height>=44)
}
async function audit(p){
  if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const issues=await p.evaluate(async()=>{
    const {violations}=await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    return violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
  })
  assert.deepEqual(issues,[])
}
async function png(p,selector,x,y){
  const [artifact]=await Promise.all([p.waitForEvent('download'),p.locator(selector).click()])
  const bytes=await readFile(await artifact.path())
  assert.equal(bytes.toString('ascii',1,4),'PNG')
  assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[x,y])
  await artifact.delete()
}
async function home(w,h,touch,full){
  const p=await env.page(w,h,touch)
  try{
    await p.emulateMedia({reducedMotion:'reduce'})
    await p.goto(env.base)
    await p.evaluate(()=>document.fonts.ready)
    const tap=sel=>touch?p.tap(sel):p.click(sel)
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
    const link=p.locator('.hero .cta')
    assert.equal(await link.getAttribute('href'),'play/')
    const rect=await link.boundingBox()
    assert.ok(rect.y+rect.height<=h,'Play below the fold at '+w+' × '+h)
    await verifyCoffee(p)
    if(!full)return
    await audit(p)
    if(w<=740){
      await tap('.directory')
      assert.ok(await p.locator('#nav').isVisible())
      await p.keyboard.press('Escape')
      assert.ok(!await p.locator('#nav').isVisible())
    }
    await tap('.watch')
    await p.waitForFunction(()=>trailer.currentTime>.15&&trailer.textTracks[0]?.cues?.length===25)
    const film=await p.evaluate(()=>[trailer.duration,trailer.videoWidth,trailer.videoHeight,trailer.muted,trailer.textTracks[0].mode])
    assert.deepEqual(film,[54,w<=760?1280:1920,w<=760?720:1080,false,'showing'])
    await p.evaluate(()=>trailer.pause())
    await tap('#cc')
    assert.equal(await p.evaluate(()=>trailer.textTracks[0].mode),'disabled')
    await tap('#cc')
    for(const [t,line] of [[26.45,'there we had'],[42.82,'Rubber stretches'],[45.26,'stood up'],[2.11,'Second floor']]){
      await p.evaluate(t=>{trailer.currentTime=t},t)
      await p.waitForFunction(line=>!trailer.seeking&&trailer.readyState>=2&&Array.from(trailer.textTracks[0].activeCues||[]).some(c=>c.text.includes(line)),line)
    }
    for(let i=0;i<6;i++)await tap('#call')
    assert.equal(await p.locator('#floor').innerText(),'2')
    await tap('#call')
    assert.equal(await p.locator('#floor').innerText(),'G')
    for(const name of ['finger','pad','keys','mouse']){
      await tap('#tab-'+name)
      assert.ok(await p.locator('#'+name).isVisible())
    }
    await p.focus('#tab-keys');await p.keyboard.press('ArrowRight')
    assert.ok(await p.locator('#finger').isVisible())
    const seen=new Set()
    for(let i=0;i<8;i++){
      await tap('#next')
      const url=await p.evaluate(async()=>{const img=document.getElementById('still');await img.decode();return img.currentSrc})
      seen.add(url)
    }
    assert.equal(seen.size,8)
    await tap('details summary')
    for(const name of ['edie','guide']){
      const selector='[data-audio='+name+']'
      await tap(selector)
      await p.waitForFunction(()=>document.querySelector('.listen[aria-pressed=true]'))
      await p.waitForFunction(()=>!document.querySelector('.listen[aria-pressed=true]'))
    }
    await tap('#porter');await p.waitForSelector('#lost[open]')
    await audit(p)
    await png(p,'#receipt',880,404)
    await tap('.close')
    await tap('.hero .cta')
    await p.waitForSelector('#go')
    await verifyCoffee(p)
    await audit(p)
    for(const selector of ['#guide','#settings']){
      await tap(selector);await audit(p);await p.keyboard.press('Escape')
    }
    await tap('#go')
    await p.waitForSelector('#pause')
    await audit(p)
    await tap('#pause')
    await audit(p)
    assert.equal(await p.locator('#heading').innerText(),'Intermission')
    console.log('✓',w+' × '+h,'entrance, film, captions, seeking, controls, exhibits, voices, receipt, player, pause, axe')
  }finally{await p.close()}
}
async function booth(w,h,touch){
  const p=await env.page(w,h,touch)
  try{
    await p.goto(env.base+'stream/')
    const game=p.frameLocator('#lift')
    await game.locator('#go').waitFor()
    await p.waitForSelector('#cabinet[data-state=title]')
    await audit(p)
    await game.locator('#go').click()
    await game.locator('#pause').waitFor()
    if(touch)await game.locator('#grab').tap()
    else await p.keyboard.press('Space')
    await p.waitForFunction(()=>Number(document.getElementById('height').textContent)>1.2)
    await game.locator('#pause').click()
    await p.waitForSelector('#cabinet[data-state=paused]')
    await p.click('#help')
    await p.waitForSelector('#setup[open]')
    if(await p.locator('#swap').isVisible()){
      await p.click('#swap')
      assert.equal(await p.locator('#swap').getAttribute('aria-pressed'),'true')
    }
    await png(p,'#download',1080,1350)
    await p.keyboard.press('Escape')
    await game.locator('#choices button:first-child').click()
    await p.waitForSelector('#cabinet[data-state=playing]')
    console.log('✓',w+' × '+h,'live gauge, lift, pause, booth setup, PNG ticket and resume')
  }finally{await p.close()}
}
try{
  if(local)for(const [w,h] of [[320,568],[568,320],[768,1024],[820,420],[1024,768],[1920,1080]])await home(w,h,w<1024,false)
  await home(1440,900,false,true)
  await home(390,844,true,true)
  if(local)await home(667,375,true,true)
  await booth(1440,900,false)
  await booth(390,844,true)
  assert.deepEqual(env.errors,[])
}finally{await env.close()}
