import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const PORT = +process.env.PORT || 5731
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 700))
const SIZES = (process.env.SIZES||'390x844').split(',').map(x=>x.split('x').map(Number))
const b = await chromium.launch()
const out = process.env.OUT || 'shots'
import { mkdirSync } from 'node:fs'; mkdirSync(out, { recursive: true })
for (const [w, h] of SIZES) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true })
  const p = await ctx.newPage()
  p.on('console', m => { if (m.type() === 'error') console.log('console.error', m.text()) })
  p.on('pageerror', e => console.log('pageerror', e.message))
  await p.goto(`http://localhost:${PORT}/index.html${process.env.Q || ''}`)
  await p.waitForFunction('window.__vkeiReady', null, { timeout: 15000 })
  await p.waitForTimeout(500)
  await p.screenshot({ path: `${out}/home_${w}.png` })
  await p.evaluate(() => vk.show([{bi:3,ri:0},{bi:5,ri:1},{bi:8,ri:2},{bi:12,ri:3},{bi:20,ri:4},{bi:25,ri:5},{bi:30,ri:0},{bi:35,ri:1},{bi:41,ri:2},{bi:49,ri:5}]))
  await p.waitForTimeout(900); await p.screenshot({ path: `${out}/rev_back_${w}.png` })
  await p.evaluate(() => vk.revealAll()); await p.waitForTimeout(900); await p.screenshot({ path: `${out}/rev_end_${w}.png` })
  await p.evaluate(() => { document.getElementById('bToZukan').click() }); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/zukan_${w}.png` })
  await p.evaluate(() => vk.openDetail(vk.B[0], 5)); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/detail_${w}.png` })
  await p.evaluate(() => { document.querySelector('#sDetail [data-close]').click(); vk.openHow() }); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/how_${w}.png` })
  await p.evaluate(() => { document.querySelector('#sHow [data-close]').click(); vk.setTab('gacha'); vk.show([{bi:2,ri:3,isNew:true}],1) }); await p.waitForTimeout(2800); await p.screenshot({ path: `${out}/single_${w}.png` })
  await ctx.close()
}
await b.close(); srv.kill()
