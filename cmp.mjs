import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
const PORT = 6177
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 700))
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true })
const p = await ctx.newPage(); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://localhost:${PORT}/index.html?lang=ja`); await p.waitForFunction('window.__vkeiReady')
const sets = {
  big: [['LUNA SEA', 5], ['Versailles', 2], ['DEAD END', 0], ['Dué le quartz', 3], ['DEZERT', 5], ['Phantasmagoria', 4]],
  eras: [['ZI:KILL', 1], ['PIERROT', 2], ['MALICE MIZER', 0], ['ROUAGE', 3], ['己龍', 4], ['アルルカン', 5], ['BugLug', 2], ['MUCC', 0], ['RAZOR', 1]]
}
for (const [name, list] of Object.entries(sets)) {
  await p.evaluate(async ([list, cols]) => {
    document.getElementById('loading').hidden = true
    let o = document.getElementById('cmp'); if (o) o.remove()
    o = document.createElement('div'); o.id = 'cmp'; o.style.cssText = `position:fixed;inset:0;z-index:999;background:#0b090a;display:grid;grid-template-columns:repeat(${cols},1fr);gap:10px;padding:12px;align-content:start`
    document.body.appendChild(o)
    for (const [n, ri] of list) { const bi = vk.B.findIndex(b => b.name === n); const c = document.createElement('canvas'); c.style.cssText = 'width:100%;aspect-ratio:5/7;display:block'; o.appendChild(c); const bd = vk.B[bi]; await new Promise(ok => { const im = new Image(); im.onload = ok; im.onerror = ok; if (bd.image) im.src = bd.image.src; else ok() }); }
  }, [list, name === 'big' ? 2 : 3])
  await p.evaluate(list => { const cs = document.querySelectorAll('#cmp canvas'); list.forEach(([n, ri], i) => { const bi = vk.B.findIndex(b => b.name === n); const bd = vk.B[bi]; const c = cs[i]; const dpr = 2, w = c.clientWidth; c.width = w * dpr; c.height = w * 7 / 5 * dpr; let im = null; if (bd.image) { im = new Image(); im.src = bd.image.src } Card.draw(c.getContext('2d'), c.width, c.height, bd, ri, bd.no, { T: VK.T.ja, img: im && im.complete ? im : null, small: false }) }) }, list)
  await p.waitForTimeout(500); await p.screenshot({ path: `shots/cmp_${name}.png` })
}
await b.close(); srv.kill()
