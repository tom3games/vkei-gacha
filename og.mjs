import './mute-auto.mjs'
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const PORT = 6291
const srv = spawn('node', ['server.mjs'], { env: { ...process.env, PORT }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 600))
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } })
await p.goto(`http://localhost:${PORT}/index.html?lang=ja`); await p.waitForFunction('window.__vkeiReady')
const url = await p.evaluate(async () => {
  const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d')
  const idx = n => vk.B.findIndex(b => b.name === n)
  const picks = [[idx('DIR EN GREY'), 2], [idx('摩天楼オペラ'), 3], [idx('LUNA SEA'), 5]]
  await Promise.all(picks.map(([i]) => new Promise(ok => { const m = vk.B[i]; const im = new Image(); im.onload = ok; im.onerror = ok; im.src = m.image.src })))
  c.fillStyle = '#0b090a'; c.fillRect(0, 0, W, H)
  c.fillStyle = 'rgba(255,255,255,.022)'; for (let x = 0; x < W; x += 9) c.fillRect(x, 0, 1, H)
  const g = c.createRadialGradient(850, 700, 20, 850, 700, 640); g.addColorStop(0, 'rgba(170,24,50,.55)'); g.addColorStop(1, 'rgba(170,24,50,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
  // 左: 縦書きの題
  c.fillStyle = '#ece8e6'; c.font = '800 118px ' + Card.SERIF; c.textAlign = 'center'; c.textBaseline = 'middle'
  const t = ['V', '系', 'ガ', 'チ', 'ャ']; t.forEach((ch, i) => { c.fillStyle = i === 0 ? '#e23b57' : '#ece8e6'; c.fillText(ch, 150, 92 + i * 108) })
  c.fillStyle = '#e23b57'; c.fillRect(240, 60, 2, 510)
  c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#c3c7cf'; c.font = '700 17px ' + Card.SANS; c.fillText('V I S U A L   K E I   G A C H A', 272, 120)
  c.fillStyle = '#ece8e6'; c.font = '800 40px ' + Card.SERIF; c.fillText('実在のバンドを', 272, 200); c.fillText('カードにして引く。', 272, 252)
  c.fillStyle = '#b9b3b6'; c.font = '500 20px ' + Card.SANS; c.fillText('刷りはN〜LRの6段階。', 272, 312); c.fillText('どのバンドも、どの刷りでも出る。', 272, 344)
  c.fillStyle = '#8d8689'; c.font = '500 14px ' + Card.SANS; c.fillText('非公式のファンメイド。レアリティはバンドの優劣ではありません。', 272, 566)
  // 右: カード3枚
  const spec = [[632, 170, 190, 266, -5, 0], [826, 140, 190, 266, 0, 1], [1004, 178, 190, 266, 5, 2]]
  picks.forEach(([i, ri], k) => { const [x, y, w, h, rot] = spec[k]; const bnd = vk.B[i]; const im = new Image(); im.src = bnd.image && bnd.image.src
    c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(rot * Math.PI / 180); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30; c.translate(-w / 2, -h / 2); Card.draw(c, w, h, bnd, ri, bnd.no, { T: VK.T.ja, img: im.complete ? im : null }); c.restore() })
  return cv.toDataURL('image/png')
})
writeFileSync('og.png', Buffer.from(url.split(',')[1], 'base64'))
await b.close(); srv.kill(); console.log('og.png')
