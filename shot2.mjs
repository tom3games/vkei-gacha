import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const PORT = 6173
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 700))
const b = await chromium.launch()
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })
const p = await ctx.newPage()
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://localhost:${PORT}/index.html?lang=ja`)
await p.waitForFunction('window.__vkeiReady')
const idx = n => p.evaluate(n => vk.B.findIndex(b => b.name === n), n)
for (const [n, ri, f] of [['LUNA SEA', 5, 'luna'], ['摩天楼オペラ', 3, 'maten'], ['黒夢', 1, 'kuro'], ['DIR EN GREY', 2, 'deg']]) {
  const bi = await idx(n)
  await p.evaluate(([bi, ri]) => { document.getElementById('vReveal').hidden = true; vk.show([{ bi, ri, isNew: true }], 1) }, [bi, ri])
  await p.waitForTimeout(2600); await p.screenshot({ path: `shots/card_${f}.png`, clip: { x: 0, y: 50, width: 390, height: 520 } })
}
await b.close(); srv.kill()
