import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const PORT = 6178
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 700))
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
await p.goto(`http://localhost:${PORT}/index.html?lang=ja`); await p.waitForFunction('window.__vkeiReady')
const url = await p.evaluate(async () => {
  const L = [['MALICE MIZER', 0], ['DEAD END', 0], ['Dué le quartz', 1], ['アルルカン', 2], ['Versailles', 2], ['ROUAGE', 3], ['己龍', 3], ['Phantasmagoria', 4], ['DEZERT', 5], ['LUNA SEA', 5]]
  const res = L.map(([n, ri]) => ({ bi: vk.B.findIndex(b => b.name === n), ri }))
  return (await vk.shareCanvas(res)).toDataURL('image/png')
})
writeFileSync('shots/cmp_share.png', Buffer.from(url.split(',')[1], 'base64'))
await p.evaluate(() => { vk.show([{bi:vk.B.findIndex(b=>b.name==='DEAD END'),ri:0},{bi:vk.B.findIndex(b=>b.name==='Versailles'),ri:2},{bi:vk.B.findIndex(b=>b.name==='Dué le quartz'),ri:3},{bi:vk.B.findIndex(b=>b.name==='DEZERT'),ri:5},{bi:vk.B.findIndex(b=>b.name==='MALICE MIZER'),ri:1},{bi:vk.B.findIndex(b=>b.name==='アルルカン'),ri:2},{bi:vk.B.findIndex(b=>b.name==='LUNA SEA'),ri:4},{bi:vk.B.findIndex(b=>b.name==='ZI:KILL'),ri:0},{bi:vk.B.findIndex(b=>b.name==='MUCC'),ri:1},{bi:vk.B.findIndex(b=>b.name==='Phantasmagoria'),ri:5}]) })
await p.waitForTimeout(900); await p.click('#bSkip'); await p.waitForFunction('vk.R&&vk.R.done'); await p.waitForTimeout(900)
await p.screenshot({ path: 'shots/cmp_ten.png' })
await b.close(); srv.kill()
