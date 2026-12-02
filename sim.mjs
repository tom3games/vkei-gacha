// 抽選の検査: 1万回（と10万回）引いて、刷りの出る割合・バンドの偏り・10連の当たり方を数える。node sim.mjs
import vm from 'node:vm'
import fs from 'node:fs'
const ctx = { self: {}, console }; vm.createContext(ctx)
vm.runInContext(fs.readFileSync(new URL('./data.js', import.meta.url), 'utf8') + '\n;this.VK = VK', ctx)
const VK = ctx.VK
const N_BANDS = JSON.parse(fs.readFileSync(new URL('./data/bands.json', import.meta.url), 'utf8')).bands.length
function run(n) {
  const rar = [0, 0, 0, 0, 0, 0], band = new Array(N_BANDS).fill(0), bestRar = new Array(N_BANDS).fill(-1)
  for (let i = 0; i < n; i++) { const r = VK.rollRarity(Math.random()), b = VK.rollBand(N_BANDS, Math.random()); rar[r]++; band[b]++; if (r > bestRar[b]) bestRar[b] = r }
  return { rar, band, bestRar }
}
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++ }
const a = run(10000)
console.log('10000回: ', VK.RAR.map((r, i) => `${r.k} ${(a.rar[i] / 100).toFixed(2)}% (設定${r.p}%)`).join(' / '))
// 設定値との差は二項分布の5σ以内（1万回で LR は 50±35 くらい）
VK.RAR.forEach((r, i) => { const p = r.p / 100, sd = Math.sqrt(10000 * p * (1 - p)); ok(Math.abs(a.rar[i] - 10000 * p) <= 5 * sd, `${r.k}: ${a.rar[i]}回 (期待 ${10000 * p} ±${Math.round(5 * sd)})`) })
ok(VK.RAR.reduce((s, r) => s + r.p, 0) === 100, '確率の合計が 100%')
const b = run(100000)
const exp = 100000 / N_BANDS, sdb = Math.sqrt(100000 * (1 / N_BANDS) * (1 - 1 / N_BANDS))
ok(Math.min(...b.band) > exp - 5 * sdb && Math.max(...b.band) < exp + 5 * sdb, `バンド${N_BANDS}組が同じ確率: 最少${Math.min(...b.band)} 最多${Math.max(...b.band)}（期待${Math.round(exp)} ±${Math.round(5 * sdb)}）`)
ok(b.bestRar.every(x => x === 5), '10万回で全バンドに LR の刷りが出る（バンドごとの刷りの制限なし）')
// 刷りとバンドが独立か（LR だけ特定のバンドに偏らない）
const lr = new Array(N_BANDS).fill(0); for (let i = 0; i < 400000; i++) if (VK.rollRarity(Math.random()) === 5) lr[VK.rollBand(N_BANDS, Math.random())]++
const tot = lr.reduce((s, x) => s + x, 0); const chi = lr.reduce((s, x) => s + (x - tot / N_BANDS) ** 2 / (tot / N_BANDS), 0)
ok(chi < N_BANDS - 1 + 4 * Math.sqrt(2 * (N_BANDS - 1)), `LR(${tot}枚)がバンドに偏らない: χ²=${chi.toFixed(1)} (自由度${N_BANDS - 1})`)
// 10連・図鑑の進み方
let ten = { noSR: 0, lr: 0 }; const T = 20000
for (let i = 0; i < T; i++) { let best = 0; for (let k = 0; k < 10; k++) best = Math.max(best, VK.rollRarity(Math.random())); if (best < 2) ten.noSR++; if (best === 5) ten.lr++ }
console.log(`10連: SR以上が1枚も無い ${(ten.noSR / T * 100).toFixed(1)}%（理論 ${(Math.pow(.8, 10) * 100).toFixed(1)}%） / LRが1枚以上 ${(ten.lr / T * 100).toFixed(1)}%（理論 ${((1 - Math.pow(.995, 10)) * 100).toFixed(1)}%）`)
ok(Math.abs(ten.noSR / T - Math.pow(.8, 10)) < .012, '10連で SR 以上が出ない割合が理論どおり')
// 図鑑コンプまでの回数（バンドだけ。刷りは問わない）
const runs = []; for (let k = 0; k < 400; k++) { const seen = new Set(); let n = 0; while (seen.size < N_BANDS) { seen.add(VK.rollBand(N_BANDS, Math.random())); n++ } runs.push(n) }
runs.sort((x, y) => x - y); console.log(`図鑑コンプ（${N_BANDS}組）までの引く回数: 中央値 ${runs[200]} / 9割の人が ${runs[360]} 回以内（約 ${(runs[200] / 10).toFixed(0)} 回の10連）`)
// 乱数の穴: 境界値
ok(VK.rollRarity(0) === 0 && VK.rollRarity(0.9999999) === 5 && VK.rollBand(N_BANDS, 0) === 0 && VK.rollBand(N_BANDS, 0.99999999) === N_BANDS - 1, '乱数の端でも範囲内')
// 全部のバンドの刷りの組み合わせ（バンド×刷り）が全部出うる
const combos = new Set(); for (let i = 0; i < 400000 && combos.size < N_BANDS * 6; i++) combos.add(VK.rollBand(N_BANDS, Math.random()) * 6 + VK.rollRarity(Math.random())); console.log(`バンド×刷り ${N_BANDS * 6} 通りのうち 40万回で出た数: ${combos.size}`)
process.exit(fail ? 1 : 0)
