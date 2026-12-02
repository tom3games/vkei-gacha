import './mute-auto.mjs'
import { MUTE_LAUNCH, muteContext } from './mute.mjs'
import { chromium, webkit } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync, existsSync, readdirSync } from 'node:fs'
const ROOT = import.meta.dirname
mkdirSync(ROOT + '/shots', { recursive: true })
const PORT = +process.env.VPORT || 6290
const server = spawn(process.execPath, ['server.mjs'], { cwd: ROOT, env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' })
await new Promise(r => setTimeout(r, 500))
const URL0 = `http://localhost:${PORT}/index.html`
let pass = 0, fail = 0; const results = []
async function t(name, fn) { try { const r = await fn(); if (r === false) throw new Error('false'); pass++; results.push(`ok   ${name}${r && r !== true ? '  ' + JSON.stringify(r).slice(0, 160) : ''}`) } catch (e) { fail++; results.push(`FAIL ${name}  ${e.message.split('\n')[0]}`) } }
const expect = (c, msg) => { if (!c) throw new Error(msg) }
async function open(browser, opts = {}, q = '?lang=ja', pre) {
  const ctx = await browser.newContext({ locale: 'ja-JP', viewport: { width: 390, height: 844 }, ...opts })
  await muteContext(ctx)
  if (pre) await ctx.addInitScript(pre); else await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('vk_init')) { localStorage.clear(); sessionStorage.setItem('vk_init', '1') } } catch (e) {} })
  const p = await ctx.newPage(); p.errs = []
  p.on('pageerror', e => p.errs.push('pageerror ' + e.message))
  p.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|Failed to load resource/.test(m.text())) p.errs.push('console ' + m.text()) })
  p.on('requestfailed', r => { if (!/fonts\.(googleapis|gstatic)|twitter|ofuse|tom3games\.com/.test(r.url())) p.errs.push('reqfail ' + r.url()) })
  await p.goto(URL0 + q); await p.waitForFunction(() => window.__vkeiReady, null, { timeout: 15000 })
  return p
}
const fit = p => p.evaluate(() => {
  const H = innerHeight, W = innerWidth, de = document.documentElement, over = []
  if (de.scrollHeight > H + 1) over.push('page:' + de.scrollHeight)
  if (de.scrollWidth > W + 1) over.push('pageW:' + de.scrollWidth)
  for (const el of document.querySelectorAll('.view:not([hidden]) button, .view:not([hidden]) canvas, .navWrap:not([hidden]) button')) {
    if (el.closest('[hidden]') || !el.offsetParent && getComputedStyle(el).position !== 'fixed') continue
    if (el.closest('#zGrid')) continue
    const r = el.getBoundingClientRect(); if (!r.width) continue
    const bot = H - (document.documentElement.classList.contains('inapp-x') ? 52 : 0)
    if (r.bottom > bot + 1 || r.left < -1 || r.right > W + 1 || r.top < -1) over.push((el.id || el.className || el.tagName) + ':' + Math.round(r.top) + '-' + Math.round(r.bottom))
  }
  return { H, over: over.slice(0, 6) }
})
const variance = (p, sel) => p.evaluate(sel => { const c = document.querySelector(sel), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, s2 = 0, n = 0; for (let i = 0; i < d.length; i += 52) { const v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; s += v; s2 += v * v; n++ } return Math.round(s2 / n - (s / n) ** 2) }, sel)
const wait = (p, ms) => p.waitForTimeout(ms)
const settle = async p => { await p.waitForFunction(() => vk.R && vk.R.done, null, { timeout: 20000 }) }

const browser = await chromium.launch(MUTE_LAUNCH)
let p = await open(browser)
await t('起動時にエラーが出ない', async () => { expect(!p.errs.length, p.errs.join('|')) })
await t('ブラウザの拡大が起きない', async () => {
  const r = await p.evaluate(() => { const vp = document.querySelector('meta[name=viewport]').content; const g = new Event('gesturestart', { cancelable: true }); document.dispatchEvent(g); const w = new WheelEvent('wheel', { ctrlKey: true, deltaY: -10, bubbles: true, cancelable: true }); window.dispatchEvent(w); return { vp, gesture: g.defaultPrevented, wheel: w.defaultPrevented, ta: getComputedStyle(document.documentElement).touchAction, us: getComputedStyle(document.body).userSelect } })
  expect(/user-scalable=no/.test(r.vp) && r.gesture && r.wheel && r.ta === 'manipulation' && r.us === 'none', JSON.stringify(r))
})
await t('OGP 一式と canonical', async () => {
  const r = await p.evaluate(() => ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'].map(k => !!document.querySelector(`meta[property="${k}"]`)).concat(!!document.querySelector('meta[name="twitter:card"]'), !!document.querySelector('link[rel=canonical]')))
  expect(r.every(Boolean), JSON.stringify(r)); expect(existsSync(ROOT + '/og.png'), 'og.png が無い')
})

// ---- データの検査
const D = JSON.parse(readFileSync(ROOT + '/data/bands.json', 'utf8'))
await t('データ: 収録60〜100組', async () => { expect(D.bands.length >= 60 && D.bands.length <= 100, D.bands.length); return D.bands.length })
await t('データ: id と名前に重複がない（改名・表記ゆれの二重登録を含む）', async () => {
  const ids = new Set(), names = new Map()
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/[^a-z0-9぀-ヿ㐀-鿿]/g, '')
  for (const b of D.bands) {
    expect(!ids.has(b.id), 'id重複 ' + b.id); ids.add(b.id)
    for (const n of [b.name, b.latin, ...(b.aka || [])].filter(Boolean)) { const k = norm(n); if (!k) continue; if (names.has(k) && names.get(k) !== b.id) throw new Error('二重登録 ' + n + ' ' + names.get(k) + ' / ' + b.id); names.set(k, b.id) }
  }
})
await t('データ: 必須項目・出典・確認日・値の範囲', async () => {
  for (const b of D.bands) {
    expect(b.name && b.id, 'name/id'); expect(b.formed === null || (Number.isInteger(b.formed) && b.formed >= 1980 && b.formed <= 2026), '結成年 ' + b.name + b.formed)
    expect([null, 'active', 'hiatus', 'disbanded'].includes(b.status), '状況 ' + b.name)
    expect(Array.isArray(b.sources) && b.sources.length >= 1 && b.sources.every((s, i) => i === 0 ? /^https:\/\/ja\.wikipedia\.org\//.test(s.url) : /^https?:\/\//.test(s.url)), '出典 ' + b.name)
    expect(/^\d{4}-\d\d-\d\d$/.test(b.checked), '確認日 ' + b.name)
  }
})
await t('データ: 写真は自由ライセンスで、ファイルがあり、情報が揃っている', async () => {
  let n = 0
  for (const b of D.bands) if (b.image) { n++; const i = b.image; expect(/^(CC BY(-SA)? \d\.\d|CC0|Public domain)$/.test(i.license), '許諾 ' + b.name + i.license); expect(i.author && /^https:\/\/commons\.wikimedia\.org\//.test(i.fileUrl) && i.licenseUrl && i.checked, '帰属 ' + b.name); expect(existsSync(ROOT + '/' + i.src), '画像なし ' + i.src) }
  const files = readdirSync(ROOT + '/img').filter(f => f.endsWith('.webp')); expect(files.length === n, `img ${files.length} と ${n} が違う`)
  return n
})
await t('データ: 状況が不明でも結成年が空でも描画できる', async () => { const bi = D.bands.findIndex(b => b.formed == null || !b.status); await p.evaluate(bi => { vk.show([{ bi, ri: 5 }], 1) }, bi); await wait(p, 1800); expect(!p.errs.length, p.errs.join('|')); await p.evaluate(() => { document.getElementById('vReveal').hidden = true; document.getElementById('corner').hidden = false }) })

// ---- 遊びの通し（1連）
await p.evaluate(() => { localStorage.clear(); vk.reset(); document.getElementById('vReveal').hidden = true; document.getElementById('corner').hidden = false; vk.setTab('gacha') })
await p.reload(); await p.waitForFunction(() => window.__vkeiReady)
await t('1連: 押すとカードが出て、図鑑と回数が保存される', async () => {
  await p.click('#bOne'); await p.waitForSelector('#vReveal:not([hidden])'); await wait(p, 600)
  await p.waitForFunction(() => vk.R && vk.R.phase === 'face', null, { timeout: 6000 })   // 自動でめくれる
  await settle(p)
  const s = await p.evaluate(() => ({ d: vk.S.draws, o: Object.keys(vk.S.own).length, vis: !document.getElementById('rBtns').hidden }))
  expect(s.d === 1 && s.o === 1 && s.vis, JSON.stringify(s))
  expect(await variance(p, '#rCv') > 300, 'カードが描けていない')
  await p.screenshot({ path: ROOT + '/shots/v_single.png' })
})
await t('1連: 再読み込みしても記録が残る', async () => { await p.reload(); await p.waitForFunction(() => window.__vkeiReady); const s = await p.evaluate(() => ({ d: vk.S.draws, o: Object.keys(vk.S.own).length })); expect(s.d === 1 && s.o === 1, JSON.stringify(s)) })
await t('10連: 低い刷りから順に・全部めくると結果が出て、もう一回が押せる', async () => {
  await p.click('#bTen'); await p.waitForSelector('#vReveal:not([hidden])'); await wait(p, 700)
  const ras = await p.evaluate(() => vk.R.res.map(r => r.ri)); expect(ras.length === 10 && ras.every((x, i) => i === 0 || x >= ras[i - 1]), JSON.stringify(ras))
  // 1枚ずつタップでめくる→途中でスキップ
  await p.click('#rStage'); await wait(p, 300); await p.click('#rStage'); await wait(p, 300)
  const mid = await p.evaluate(() => vk.R.i); expect(mid === 1, 'つぎへ進まない ' + mid)
  await p.click('#bSkip'); await settle(p)
  const s = await p.evaluate(() => ({ d: vk.S.draws, th: document.querySelectorAll('#thumbs .th:not(.hid)').length, btn: !document.getElementById('rBtns').hidden }))
  expect(s.d === 11 && s.th === 10 && s.btn, JSON.stringify(s)); await p.screenshot({ path: ROOT + '/shots/v_ten.png' })
  await p.click('#bAgain'); await wait(p, 500); const s2 = await p.evaluate(() => ({ d: vk.S.draws, n: vk.R.res.length })); expect(s2.d === 21 && s2.n === 10, JSON.stringify(s2))
  await p.click('#bSkip'); await settle(p)
})
await t('重複: 新規・刷り更新・同じ刷りの扱い', async () => {
  const r = await p.evaluate(() => {
    vk.reset(); const keepB = VK.rollBand, keepR = VK.rollRarity; const out = []
    const go = (bi, ri) => { VK.rollBand = () => bi; VK.rollRarity = () => ri; const x = vk.roll(1)[0]; out.push([x.isNew, x.up]) }
    go(0, 0); go(0, 2); go(0, 1); go(0, 2)
    VK.rollBand = keepB; VK.rollRarity = keepR; const o = vk.S.own[vk.B[0].id]; return { out, n: o.n, best: o.best, c: o.c }
  })
  expect(JSON.stringify(r.out) === '[[true,false],[false,true],[false,false],[false,false]]' && r.n === 4 && r.best === 2 && r.c[2] === 2, JSON.stringify(r))
})
await p.evaluate(() => { document.getElementById('vReveal').hidden = true; document.getElementById('corner').hidden = false })
await t('図鑑: 件数・獲得率・検索・フィルタ・未獲得は名前を隠す', async () => {
  await p.evaluate(() => { vk.reset(); const s = vk.S; for (const k of [0, 4, 5]) s.own[vk.B[k].id] = { n: 1, best: k % 6, c: [1, 0, 0, 0, 0, 0] }; vk.save(); vk.setTab('zukan') }); await wait(p, 700)
  const r = await p.evaluate(() => ({ cells: document.querySelectorAll('#zGrid .zc').length, lock: [...document.querySelectorAll('#zGrid .zc.lock .nm')].every(e => /^No\.\d{3}$/.test(e.textContent)), rate: document.getElementById('zCount').textContent }))
  expect(r.cells === D.bands.length && r.lock && /3 \/ /.test(r.rate), JSON.stringify(r))
  await p.fill('#zSearch', 'luna'); await wait(p, 300); const a = await p.evaluate(() => document.querySelectorAll('#zGrid .zc').length); expect(a === 1, 'luna ' + a)
  await p.fill('#zSearch', 'ルナ'); await wait(p, 300); expect(await p.evaluate(() => document.querySelectorAll('#zGrid .zc').length) === 1, 'ルナ')
  await p.fill('#zSearch', 'きんばく'); await wait(p, 300); expect(await p.evaluate(() => document.querySelectorAll('#zGrid .zc').length) === 1, 'きんばく（別名）')
  await p.fill('#zSearch', 'zzzz存在しない'); await wait(p, 300); expect(await p.evaluate(() => !!document.querySelector('.zEmpty')), '空の表示')
  await p.fill('#zSearch', ''); await p.click('#zChips button:nth-child(2)'); await wait(p, 300); expect(await p.evaluate(() => document.querySelectorAll('#zGrid .zc').length) === 3, '獲得フィルタ')
  await p.click('#zChips button:nth-child(3)'); await wait(p, 300); expect(await p.evaluate(() => document.querySelectorAll('#zGrid .zc').length) === D.bands.length - 3, '未獲得フィルタ')
  await p.click('#zChips button:nth-child(1)'); await wait(p, 600); await p.screenshot({ path: ROOT + '/shots/v_zukan.png' })
})
await t('図鑑: 全部集めると100%と出る・描画が崩れない', async () => {
  await p.evaluate(() => { for (const b of vk.B) vk.S.own[b.id] = { n: 2, best: 5, c: [0, 0, 0, 0, 0, 2] }; vk.setTab('gacha'); vk.setTab('zukan') }); await wait(p, 700)
  expect(await p.evaluate(() => document.getElementById('zRate').textContent) === '100%', '100%')
  await p.evaluate(() => { document.getElementById('zGrid').scrollTop = 4000 }); await wait(p, 500); await p.screenshot({ path: ROOT + '/shots/v_zukan_full.png' }); expect(!p.errs.length, p.errs.join('|'))
})
await t('詳細: 写真のクレジットとライセンスのリンクが出る・出典リンクが出る', async () => {
  const bi = await p.evaluate(() => vk.B.findIndex(b => b.image)); await p.evaluate(bi => vk.openDetail(vk.B[bi], 3), bi); await wait(p, 600)
  const r = await p.evaluate(() => { const t = document.getElementById('detIn'); return { a: [...t.querySelectorAll('a')].map(a => a.href), txt: t.textContent } })
  expect(r.a.length >= 3 && r.a.some(h => /creativecommons\.org/.test(h)) && r.a.some(h => /commons\.wikimedia\.org/.test(h)) && r.a.some(h => /wikipedia\.org/.test(h)), JSON.stringify(r.a)); expect(/写真/.test(r.txt), '写真の表記')
  await p.screenshot({ path: ROOT + '/shots/v_detail.png' }); await p.click('#sDetail [data-close]')
})
await t('活動状況: 空の組は3組以下で理由の備考がある・埋めた組は出典が2つ以上。詳細は「確認中」', async () => {
  const nul = D.bands.filter(b => !b.status); expect(nul.length <= 3 && nul.every(b => b.note), JSON.stringify(nul.map(b => b.name)))
  const filled = D.bands.filter(b => b.status && b.sources.length < 2 && !b.sources.some(s => /wikipedia/.test(s.url))); expect(!filled.length, '出典なし ' + filled.map(b => b.name))
  const bi = D.bands.findIndex(b => !b.status); await p.evaluate(bi => { vk.S.own[vk.B[bi].id] = { n: 1, best: 2, c: [0, 0, 1, 0, 0, 0] }; vk.openDetail(vk.B[bi], 2) }, bi); await wait(p, 400)
  const tx = await p.evaluate(() => document.getElementById('detIn').textContent); expect(/確認中/.test(tx) && !/活動\s*不明/.test(tx), tx.slice(0, 80)); await p.click('#sDetail [data-close]')
})
await t('遊び方: レアリティの注意・非公式の明記・確率の表・クレジット', async () => {
  await p.evaluate(() => vk.openHow()); await wait(p, 300); const tx = await p.evaluate(() => document.getElementById('howIn').textContent)
  expect(/バンドの優劣ではありません/.test(tx) && /非公式のファン/.test(tx) && /50%/.test(tx) && /0\.5%/.test(tx) && /写真のクレジット/.test(tx), 'how'); await p.screenshot({ path: ROOT + '/shots/v_how.png' }); await p.click('#sHow [data-close]')
})
await t('ホーム: 注意書きが見える（レアリティ・非公式）', async () => { await p.evaluate(() => vk.setTab('gacha')); const n = await p.evaluate(() => { const e = document.getElementById('hNotes'), r = e.getBoundingClientRect(); return { t: e.textContent, ok: r.bottom <= innerHeight - 40 && r.height > 10 } }); expect(/バンドの優劣ではありません/.test(n.t) && /非公式/.test(n.t) && n.ok, JSON.stringify(n)) })
await t('英語に切り替わる', async () => { await p.click('#bLang'); const r = await p.evaluate(() => ({ t: document.getElementById('bTen').textContent, l: document.documentElement.lang })); expect(r.t === 'Pull 10' && r.l === 'en', JSON.stringify(r)); await p.click('#bLang') })
await t('結果画像: 10連と1連が 1200x675 で描け、空でない', async () => {
  const r = await p.evaluate(async () => { const out = []; for (const n of [10, 1]) { const res = Array.from({ length: n }, (_, i) => ({ bi: (i * 7) % vk.B.length, ri: i % 6 })); res.sort((a, b) => a.ri - b.ri); const cv = await vk.shareCanvas(res); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let s = 0, s2 = 0, k = 0; for (let i = 0; i < d.length; i += 97) { const v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; s += v; s2 += v * v; k++ } out.push({ w: cv.width, h: cv.height, v: Math.round(s2 / k - (s / k) ** 2), url: n === 10 ? cv.toDataURL('image/png') : cv.toDataURL('image/png') }) } return out })
  expect(r.every(x => x.w === 1200 && x.h === 675 && x.v > 400), JSON.stringify(r.map(x => [x.w, x.h, x.v])))
  const fs = await import('node:fs'); fs.writeFileSync(ROOT + '/shots/v_share10.png', Buffer.from(r[0].url.split(',')[1], 'base64')); fs.writeFileSync(ROOT + '/shots/v_share1.png', Buffer.from(r[1].url.split(',')[1], 'base64'))
})
await t('X 共有: 画像つき共有が使えない環境では intent の URL を開く', async () => {
  await p.evaluate(() => { localStorage.clear(); vk.reset(); vk.setTab('gacha') }); await p.click('#bTen'); await p.click('#bSkip'); await settle(p)
  const pop = p.waitForEvent('popup', { timeout: 8000 }); await p.click('#bShare'); const pg = await pop
  const u = pg.url(); expect(/twitter\.com\/intent\/tweet|x\.com\/intent/.test(u) && /vkei-gacha/.test(decodeURIComponent(u)) && /V%E7%B3%BB%E3%82%AC%E3%83%81%E3%83%A3/.test(u), u); await pg.close()
})
await t('音: 呼ばれて、実際には無音（Chromium）', async () => { const r = await p.evaluate(() => ({ n: vk.soundCalls, m: window.__muteOk && window.__muteOk() })); expect(r.n > 0 && r.m, JSON.stringify(r)) })
await t('保存が使えない・壊れていても起動する', async () => {
  const q1 = await open(browser, {}, '?lang=ja', () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('denied') } }) }); await q1.click('#bOne'); await wait(q1, 300); expect(!q1.errs.filter(e => !/denied/.test(e)).length, q1.errs.join('|')); await q1.close()
  const q2 = await open(browser, {}, '?lang=ja', () => { try { localStorage.setItem('vkeiGacha1', '{broken') } catch (e) {} }); expect(await q2.evaluate(() => vk.S.draws === 0), 'broken'); await q2.close()
})
await p.close()

// ---- スマホ縦3サイズ × 全画面 × 通常と X アプリ内
const SIZES = [[360, 640], [390, 844], [430, 932]]
for (const inapp of [false, true]) for (const [w, h] of SIZES) {
  const q = await open(browser, { viewport: { width: w, height: h }, hasTouch: true, deviceScaleFactor: 2 }, '?lang=ja' + (inapp ? '&inapp=x' : ''))
  const tag = `${w}x${h}${inapp ? ' X内' : ''}`
  const seen = {}
  seen.home = await fit(q); await q.screenshot({ path: `${ROOT}/shots/fit-${w}${inapp ? 'x' : ''}-home.png` })
  await q.evaluate(() => { for (let i = 0; i < 12; i++) vk.S.own[vk.B[i * 5].id] = { n: 1, best: i % 6, c: [1, 0, 0, 0, 0, 0] }; vk.setTab('zukan') }); await wait(q, 600); seen.zukan = await fit(q)
  await q.screenshot({ path: `${ROOT}/shots/fit-${w}${inapp ? 'x' : ''}-zukan.png` })
  await q.evaluate(() => vk.setTab('gacha'))
  await q.click('#bTen'); await q.waitForSelector('#vReveal:not([hidden])'); await wait(q, 900); seen.back = await fit(q)
  await q.click('#bSkip'); await settle(q); await wait(q, 700); seen.ten = await fit(q); await q.screenshot({ path: `${ROOT}/shots/fit-${w}${inapp ? 'x' : ''}-ten.png` })
  await q.evaluate(() => { document.getElementById('vReveal').hidden = true; document.getElementById('corner').hidden = false; document.getElementById('navWrap').hidden = false; vk.draw(1) }); await settle(q); await wait(q, 700); seen.one = await fit(q); await q.screenshot({ path: `${ROOT}/shots/fit-${w}${inapp ? 'x' : ''}-one.png` })
  for (const [v, r] of Object.entries(seen)) await t(`一画面に収まる ${tag} ${v}`, async () => { expect(!r.over.length, JSON.stringify(r)) })
  await t(`${tag}: エラーなし`, async () => { expect(!q.errs.length, q.errs.join('|')) })
  await q.close()
}
await browser.close()
// ---- WebKit（iPhone 相当）
const wb = await webkit.launch()
for (const [w, h] of SIZES) {
  const wp = await open(wb, { isMobile: true, hasTouch: true, deviceScaleFactor: 2, viewport: { width: w, height: h } })
  await t(`WebKit ${w}x${h}: 通しで遊べる（1連→10連→図鑑→詳細）`, async () => {
    await wp.tap('#bOne'); await wp.waitForFunction(() => vk.R && vk.R.done, null, { timeout: 12000 }); await wait(wp, 600)
    const f1 = await fit(wp); expect(!f1.over.length, 'one ' + JSON.stringify(f1))
    await wp.tap('#bAgain'); await wait(wp, 400); await wp.tap('#bSkip'); await settle(wp); await wait(wp, 500)
    await wp.screenshot({ path: `${ROOT}/shots/wk-${w}-ten.png` }); const f2 = await fit(wp); expect(!f2.over.length, 'ten ' + JSON.stringify(f2))
    await wp.tap('#bToZukan'); await wait(wp, 700); const f3 = await fit(wp); expect(!f3.over.length, 'zukan ' + JSON.stringify(f3)); await wp.screenshot({ path: `${ROOT}/shots/wk-${w}-zukan.png` })
    const cell = await wp.$('#zGrid .zc:not(.lock)'); if (cell) { await cell.tap(); await wait(wp, 500); expect(await wp.evaluate(() => !document.getElementById('sDetail').hidden), '詳細が開かない'); await wp.tap('#sDetail [data-close]') }
    expect(await variance(wp, '#zGrid .zc:not(.lock) canvas') > 200, '図鑑のカードが描けていない')
  })
  await t(`WebKit ${w}x${h}: 無音・エラーなし`, async () => { const m = await wp.evaluate(() => window.__muteOk()); expect(m && !wp.errs.length, m + wp.errs.join('|')) })
  await wp.close()
}
const wq = await open(wb, { isMobile: true, hasTouch: true })
await t('WebKit: 2本指の touchmove を止める', async () => { const r = await wq.evaluate(() => { const e = new Event('touchmove', { cancelable: true, bubbles: true }); Object.defineProperty(e, 'touches', { value: [{}, {}] }); document.body.dispatchEvent(e); return e.defaultPrevented }); expect(r, r) })
await wb.close()
server.kill()
console.log(results.join('\n')); console.log(`\n${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
