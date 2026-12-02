// data/bands.json と data/sources.md と data/images.md を作る。事実は「出典で確かめた物だけ」。不明は null
// 実行: node tools/build-data.mjs
import fs from 'node:fs'
const CHECKED = '2026-12-02'
const W = t => 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'))
const WP = 'Wikipedia（日本語版）'
// [name, reading, latin, formed, status, wikiTitle, officialUrl, imageSlug, aka[], note]
// status: active 活動中 / hiatus 休止中 / disbanded 解散 / null 不明
const ROWS = [
  ['DEAD END', 'デッドエンド', null, 1984, 'active', 'DEAD END (バンド)', null, null, [], '1984年に結成、1990年に活動を止め、2009年に再結成（メンバー欄の在籍期間が「2009-」で続いている）'],
  ['ZI:KILL', 'ジキル', null, 1987, 'disbanded', 'ZI:KILL', null, null, [], '1987年11月結成、1994年3月解散'],
  ['BUCK-TICK', 'バクチク', null, null, 'active', 'BUCK-TICK', 'https://buck-tick.com/', null, [], '結成年は「1984年春に前身を結成」と「活動期間1985年-」で記載が割れるため空欄。公式サイトに2026年のツアーと新曲の告知がある'],
  ['X JAPAN', 'エックスジャパン', null, 1982, 'active', 'X JAPAN', 'https://www.xjapan.com/', 'x-japan', [], '1997年に解散、2007年に再結成'],
  ['SIAM SHADE', 'シャムシェイド', null, 1989, null, 'SIAM SHADE', null, null, ['シャム'], '2002年解散、2007年に再結成ライブ、以降断続的に活動。現状の記載が一意でないため空欄'],
  ['LUNA SEA', 'ルナシー', null, 1989, 'active', 'LUNA SEA', 'https://www.lunasea.jp/', 'luna-sea', [], '2000年に終幕、2010年に活動再開'],
  ['GLAY', 'グレイ', null, 1988, 'active', 'GLAY', 'https://www.glay.co.jp/', 'glay', [], null],
  ["La'cryma Christi", 'ラクリマ・クリスティー', null, 1991, 'active', "La'cryma Christi", 'https://www.lacrymachristi.jp/', null, [], '2007年解散、2009年に再結成、2025年に4人で再結成を発表'],
  ['黒夢', 'くろゆめ', null, 1991, 'active', '黒夢', null, null, [], '1999年に無期限の活動停止、のち再結成を重ね、メンバー欄で2025年から活動中'],
  ['MALICE MIZER', 'マリスミゼル', null, 1992, 'hiatus', 'MALICE MIZER', 'http://www.malice-mizer.co.jp/', 'malice-mizer', ['マリス'], '2001年12月31日をもって活動休止（2014年に3人で一夜限りの共演）'],
  ['PENICILLIN', 'ペニシリン', null, 1992, null, 'PENICILLIN', null, null, [], '現状の記載を確かめきれず空欄'],
  ['SHAZNA', 'シャズナ', null, 1993, 'active', 'SHAZNA', null, null, [], '2017年に再始動'],
  ['Plastic Tree', 'プラスティックトゥリー', null, 1993, 'active', 'Plastic Tree', null, null, ['プラ', 'プラトゥリ', 'プラツリ'], '2024年にアルバムを発売'],
  ['ROUAGE', 'ルアージュ', null, 1993, 'disbanded', 'ROUAGE', null, null, [], '1993年12月結成、2001年解散（Wikipediaのカテゴリ「2001年に解散した音楽グループ」）'],
  ['cali≠gari', 'カリガリ', null, 1993, 'active', 'Cali≠gari', 'https://www.missitsu.com/', null, [], '2026年3月に「2028年9月10日をもって解散」を発表（解散日は未来）'],
  ['PIERROT', 'ピエロ', null, 1994, 'disbanded', 'PIERROT', null, null, [], '1994年結成、解散後の2014年に期間限定のファンクラブ'],
  ['SOPHIA', 'ソフィア', null, 1994, 'active', 'SOPHIA (バンド)', null, null, [], '活動期間は1994年から2013年、2022年に活動再開（infobox）'],
  ['Janne Da Arc', 'ジャンヌダルク', null, 1996, 'disbanded', 'Janne Da Arc', 'https://www.janne.co.jp/', null, ['ジャンヌ', 'JDA'], '2019年4月に解散を発表'],
  ['MUCC', 'ムック', null, 1997, 'active', 'MUCC', 'https://55-69.com/', null, [], '2024年に新シングルを発売'],
  ['DIR EN GREY', 'ディル・アン・グレイ', null, 1997, 'active', 'DIR EN GREY', 'https://direngrey.co.jp/', 'dir-en-grey', [], null],
  ['Raphael', 'ラファエル', null, 1997, 'disbanded', 'Raphael (バンド)', null, null, [], '2016年11月1日に解散'],
  ['Dué le quartz', 'デュール クォーツ', null, 1999, 'disbanded', 'Dué le quartz', null, null, [], '1999年2月14日から2002年9月22日'],
  ["D'espairsRay", 'ディスパーズレイ', null, 1999, 'active', "D'espairsRay", null, 'despairsray', ['ディスパ'], '2011年解散、2025年に再集結を発表、2026年にワンマン公演'],
  ['Psycho le Cému', 'サイコ・ル・シェイム', null, 1999, 'active', 'Psycho le Cemu', null, null, [], '2014年に活動再開、2025年にフェスを開催'],
  ['JILS', 'ジルス', null, 1999, 'disbanded', 'JILS', null, null, [], '2007年に活動終了・無期限活動停止（カテゴリは2007年に解散）。2011年に期間限定の復活'],
  ['NIGHTMARE', 'ナイトメア', null, 2000, 'active', 'ナイトメア (バンド)', null, 'nightmare', [], '2000年1月1日結成。2011年以降は英字表記が多い。2024〜2025年にツアー'],
  ['Kra', 'ケラ', null, 2001, null, 'Kra', null, null, [], '現状の記載を確かめきれず空欄'],
  ['the GazettE', 'ガゼット', null, 2002, 'active', 'The GazettE', 'https://the-gazette.com/', 'the-gazette', [], '2022年に結成20周年公演、2026年の記載でもバンドとしての活動が続いている'],
  ['アンティック-珈琲店-', 'アンティック・カフェ', 'ANTIC CAFE', 2003, 'active', 'アンティック-珈琲店-', null, null, ['An Cafe', 'アンカフェ'], '2019年に活動休止、2022年に再開を発表'],
  ['シド', null, 'SID', 2003, 'active', 'シド (バンド)', 'https://sid-web.info/', 'sid', [], '2023年1月にライブ活動を再開'],
  ['exist†trace', 'イグジスト・トレイス', null, 2003, null, 'Exist†trace', null, null, [], '現状の記載を確かめきれず空欄'],
  ['彩冷える', 'アヤビエ', null, 2004, 'disbanded', '彩冷える', 'https://ayabie.info/', null, [], '2010年に活動休止、2019年に再開、2025年5月6日に解散'],
  ['アリス九號.', null, 'Alice Nine.', 2004, 'active', 'アリス九號.', null, 'alice-nine', ['A9', 'アリスナイン'], '2015〜2019年はA9名義。2019年に現名義へ戻した'],
  ['girugamesh', 'ギルガメッシュ', null, 2004, 'disbanded', 'Girugamesh', null, null, [], '2004年3月に活動開始、2016年7月に解散'],
  ['lynch.', 'リンチ', null, 2004, 'active', 'Lynch.', null, null, [], '2022年9月に活動再開'],
  ['ゴールデンボンバー', null, 'golden bomber', 2004, 'active', 'ゴールデンボンバー (バンド)', null, 'golden-bomber', ['金爆', 'きんばく'], 'エアーバンド。2004年から活動中（infobox）'],
  ['Phantasmagoria', 'ファンタスマゴリア', null, 2004, 'disbanded', 'Phantasmagoria', null, null, ['ファンタス', '孫', 'マゴマゴ'], '2010年4月5日の公演で解散（限定復活の公演を挟む）'],
  ['Sadie', 'サディ', null, 2005, 'active', 'Sadie (バンド)', null, null, [], '2015年に活動休止、2023年に活動再開'],
  ['NoGoD', 'ノーゴッド', null, 2005, 'active', 'NoGoD', null, null, [], '2024年にツアーを開催'],
  ['ダウト', 'だうと', null, 2006, 'active', 'ダウト (バンド)', 'https://www.d-out.info/', null, [], '2006年に活動開始、2007年に本格始動（infobox 2006年-）'],
  ["Mix Speaker's,Inc.", 'ミックス・スピーカーズ・インク', null, 2006, 'disbanded', "Mix Speaker's,Inc.", null, null, [], '2018年2月25日に解散'],
  ['SuG', 'サグ', null, 2007, null, 'SuG', null, 'sug', [], '現状の記載を確かめきれず空欄'],
  ['vistlip', 'ヴィストリップ', null, 2007, null, 'Vistlip', null, 'vistlip', [], '現状の記載を確かめきれず空欄'],
  ['己龍', 'きりゅう', null, 2007, 'active', '己龍', null, null, [], '2007年9月17日結成、2007年から活動中（infobox）'],
  ['Versailles', 'ヴェルサイユ', null, 2007, 'active', 'Versailles (バンド)', null, 'versailles', [], '休止を経て2026年に活動再開、同年の海外フェス出演が決定'],
  ['摩天楼オペラ', 'まてんろうオペラ', null, 2007, 'active', '摩天楼オペラ', 'https://www.matenrou-opera.net/', 'matenrou-opera', [], '2026年5月に19周年ライブ'],
  ['The studs', 'スタッズ', null, 2007, null, 'The studs', null, null, [], '2009年夏に活動休止（カテゴリは解散）。記載が割れるため空欄'],
  ['DaizyStripper', 'デイジーストリッパー', null, 2007, null, 'DaizyStripper', null, 'daizystripper', [], '2013年末に一時活動休止。現状の記載を確かめきれず空欄'],
  ['9GOATS BLACK OUT', 'ナインゴーツ・ブラックアウト', null, 2007, 'disbanded', '9GOATS BLACK OUT', null, null, [], '2013年に解散'],
  ['R指定', 'アールしてい', null, 2008, 'active', 'R指定 (バンド)', 'https://r-shitei.online/', null, [], '2019年まで活動、2025年4月に活動再開を発表'],
  ['Royz', 'ロイズ', null, 2009, null, 'Royz', null, null, [], '2016〜2017年にメンバーの活動休止。現状の記載を確かめきれず空欄'],
  ['ViViD', 'ヴィヴィッド', null, 2009, null, 'ViViD (バンド)', null, null, [], '2015年解散、2025年から1年限定で活動再開。期間後の現状が確かめられず空欄'],
  ['DIAURA', 'ディオーラ', null, 2010, 'active', 'DIAURA', null, null, [], '2019年9月に再始動'],
  ['Blu-BiLLioN', 'ブルービリオン', null, 2010, 'disbanded', 'Blu-BiLLioN', null, null, [], '2021年4月17日に解散'],
  ['DEZERT', 'デザート', null, 2011, null, 'DEZERT', null, null, [], '「2011年に結成」。前身の結成は2010年12月。現状の記載を確かめきれず空欄'],
  ['The Raid.', 'レイド', null, 2011, null, 'The Raid.', null, null, [], '2011年7月27日結成。現状の記載を確かめきれず空欄'],
  ['ユナイト', 'ユナイト', null, 2011, null, 'ユナイト (バンド)', null, null, [], '2011年2月1日結成。現状の記載を確かめきれず空欄'],
  ['GOTCHAROCKA', 'ガチャロッカ', null, 2012, null, 'GOTCHAROCKA', null, null, [], 'カテゴリ「2012年に結成した音楽グループ」。現状の記載を確かめきれず空欄'],
  ['アルルカン', null, 'ΛrlequiΩ', 2013, 'active', 'アルルカン (バンド)', null, null, [], '2026年にドラムの加入を発表'],
  ['Jupiter', 'ジュピター', null, 2013, 'active', 'Jupiter (バンド)', null, 'jupiter', [], '2024年に再結成ライブの情報が解禁'],
  ['RAZOR', 'レザー', null, 2016, null, 'RAZOR', null, null, [], '2016年に東京で結成。現状の記載を確かめきれず空欄'],
  ['キズ', null, null, 2017, 'active', 'キズ (バンド)', null, null, [], '2017年始動、2026年にリリース予定が出ている'],
  ['FANATIC◇CRISIS', 'ファナティック クライシス', null, null, 'active', 'FANATIC◇CRISIS', null, null, ['FtC'], '結成年は取得した範囲で確かめられず空欄。2025年5月15日に活動再開、2026年にライブ開催'],
  ['Laputa', 'ラピュータ', null, null, 'disbanded', 'Laputa', null, null, [], '結成年は取得した範囲で確かめられず空欄。解散時のメンバーの記載あり'],
  ['Kagrra,', 'カグラ', null, null, 'disbanded', 'Kagrra,', null, 'kagrra', [], '前身「CROW」の結成は1998年、Kagrra名義でのデビューは2000年のため結成年は空欄。2011年3月3日に解散'],
  ['BugLug', 'バグラグ', null, null, null, 'BugLug', null, null, [], '結成年・現状とも取得した範囲で確かめられず空欄'],
  ['MERRY', 'メリー', null, null, null, 'MERRY', null, null, [], '結成年・現状とも取得した範囲で確かめられず空欄。2013年に一時的に活動休止した記載あり'],
]

// 活動状況の裏取り（2026-12-02）。出典: 公式サイトの最新告知・チケットサイト・報道。確かめられない組は null のまま（カードに状況の行を出さず、詳細で「確認中」）
const FIX = {
  'SIAM SHADE': ['active', 'https://www.natchin.com/information/2024/11/post-15.php', 'メンバー公式サイト（2024年11月の声明: 今後も活動と表明）。2025年2月9日にSOPHIAと合同ライブ', '2024年11月の声明で今後も活動すると表明、2025年2月に合同ライブ'],
  'PENICILLIN': ['active', 'https://www.penicillin.jp/', '公式サイト（2026年11月のツアー告知）', '公式サイトに TOUR 2026「BERSERKER」（2026年11〜12月）'],
  'Kra': ['active', 'https://kra.tokyo/', '公式サイト（2026年12月のライブ告知）', '公式サイトに Kra LIVE 2026-2027 と2026-12-03のライブ'],
  'exist†trace': ['active', 'http://www.exist-trace.com/', '公式サイト（2027年1月のライブ告知）', '公式サイトに2027/1/24出演・2027年ラテンアメリカツアーの告知'],
  'The studs': ['disbanded', null, null, '本文は2009年夏に活動休止、カテゴリは2009年に解散、ボーカルは2010年に死去（Wikipedia）。活動していないため解散扱い'],
  'vistlip': ['active', 'https://vistlip.com/', '公式サイト（2026年12月のライブ告知）', '公式サイトに2026-12-04の主催イベント'],
  'Royz': ['active', 'https://royz-web.net/', '公式サイト（2026年12月のツアー告知）', '公式サイトに ONEMAN TOUR「BEYOND THE DREAM」（2026年12月）'],
  'ViViD': ['disbanded', 'https://utaten.com/news/index/68086', 'UtaTen（2026-05-04 更新の記事: 1年限定の活動は2026-03-27 豊洲PIT公演で幕を閉じた）', '2015年解散、2025年から1年限定で再開、2026年3月27日の公演で活動終了'],
  'DEZERT': ['active', 'https://www.dezert.jp/', '公式サイト（15th ANNIVERSARY LIVE HOUSE TOUR 2026）', '公式サイトに2026年11〜12月のツアー'],
  'The Raid.': ['active', 'https://eplus.jp/sf/word/0000058722', 'イープラス（ONEMAN LIVE 2026-12-04 名古屋）', 'チケットサイトに2026-12-04のワンマン。公式サイトの所在も確認'],
  'ユナイト': ['active', 'https://www.unite-jp.com/', '公式サイト（16th Anniversary oneman live の告知）', '公式サイトに2026年11月のライブ・16周年ワンマン'],
  'GOTCHAROCKA': ['active', 'https://www.livefans.jp/groups/263647', 'LiveFans（14th anniversary tour 2026-08-29〜10-10）', '14周年ツアーを2026年8〜10月に開催、JUNの生誕ライブが2026年11月'],
  'RAZOR': ['active', 'https://razor-web.jp/', '公式サイト（10th ANNIVERSARY シングル・2026年の告知）', '公式サイトに10周年シングルと年末ワンマンの告知'],
  'BugLug': ['active', 'http://www.buglug.jp/', '公式サイト（2026年11月の告知・2027年2月のイベント）', '公式サイトに2027-02-13のイベント告知'],
  'MERRY': ['active', 'https://merryweb.jp/', '公式サイト（2026年11月の告知・2027年の公演）', '公式サイトに2027年1月10日公演の詳細'],
  'DaizyStripper': [null, null, null, '公式サイトのライブ欄は空で、2022年以降のバンドの公演が確認できない。メンバー個別の活動のみ。状況は確認中'],
  'SuG': [null, null, null, '2017年に無期限活動休止、2023年に期間限定で復活（Billboard JAPAN）。その後の状況が確認できず、状況は確認中'],
}
const meta = JSON.parse(fs.readFileSync(new URL('./image-meta.json', import.meta.url)))
const IMG = { // slug -> Commons のファイル名
  'x-japan': 'Xjapan hongkong2.jpg', 'luna-sea': 'Luna Sea in 2010.jpg', glay: 'MTV VMAJ 2014 Glay (2).jpg', 'malice-mizer': 'MALICE MIZER session DSV.png',
  'dir-en-grey': 'DEG Zenith.jpg', 'the-gazette': 'TheGazette 04292016 3 (cropped).jpg', 'alice-nine': 'Alicenine.jpg', sid: 'SID Singapore.jpg', versailles: 'Versailles 001.jpg',
  'matenrou-opera': '摩天楼オペラ ライブ写真.png', despairsray: "D'espairsRay Jrock revolution.jpg", sug: 'SuG in Bangkok (2010).jpg', vistlip: 'Vistlip 20090702 Japan Expo 01.jpg',
  kagrra: 'Kagrraband.jpg', jupiter: 'Jupiter live 2015.jpg', daizystripper: 'DaisyStripper at Animethon.jpg', 'golden-bomber': 'Golden Bomber Japan Expo.jpg', nightmare: 'NIGHTMARE-AnimeMatsuri2014.jpg'
}
const LICURL = { 'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/', 'CC BY-SA 2.5': 'https://creativecommons.org/licenses/by-sa/2.5/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/' }
const bands = [], seen = new Set()
ROWS.sort((a, b) => (a[3] ?? 9999) - (b[3] ?? 9999) || a[0].localeCompare(b[0]))
ROWS.forEach((r, i) => {
  const [name, reading, latin, formed, status, wt, off, slug, aka, note] = r
  const key = name.normalize('NFKC').toLowerCase().replace(/[^a-z0-9぀-ヿ㐀-鿿]/g, '')
  if (seen.has(key)) throw new Error('二重登録: ' + name); seen.add(key)
  const sources = [{ url: W(wt), label: WP }]
  if (off) sources.push({ url: off, label: '公式サイト' })
  const fx = FIX[name]; let st = status, nt = note
  if (fx) { st = fx[0]; nt = fx[3]; if (fx[1]) sources.push({ url: fx[1], label: fx[2] }) }
  let image = null
  if (slug) {
    const m = meta['ファイル:' + IMG[slug]]
    if (!m || !m.lic) throw new Error('画像の情報なし: ' + slug)
    if (!/^(CC BY(-SA)? \d\.\d|CC0|Public domain)/.test(m.lic)) throw new Error('自由ライセンスでない: ' + slug + ' ' + m.lic)
    image = { src: 'img/' + slug + '.webp', title: 'File:' + IMG[slug], fileUrl: m.url, author: m.artist.replace(/^Original uploader was /, '').replace(/ at fr.wikipedia.*$/, '(fr.wikipedia)').trim(), license: m.lic, licenseUrl: LICURL[m.lic] || m.licUrl, checked: CHECKED }
  }
  bands.push({ id: 'band_' + String(i + 1).padStart(4, '0'), name, reading, latin, aka: aka.length ? aka : undefined, formed, status: st, sources, checked: CHECKED, note: nt || undefined, image })
})
fs.mkdirSync(new URL('../data/', import.meta.url), { recursive: true })
fs.writeFileSync(new URL('../data/bands.json', import.meta.url), JSON.stringify({ version: 1, checked: CHECKED, bands }, null, 1))
// 出典表
const SL = { active: '活動中', hiatus: '休止中', disbanded: '解散' }
let md = `# 収録バンドの出典表（確認日 ${CHECKED}）\n\n- 結成年・活動状況は Wikipedia 日本語版の記述（と一部は公式サイト）で確かめた物だけ。確かめられない項目は空欄（不明）。推測で埋めない\n- 公式サイトは「所在を確かめたリンク」。そこに載る事実の一部だけ（BUCK-TICK の現状など）を根拠にした物は備考に書いた\n- 活動状況は変わる。確認日は ${CHECKED}。Wikipedia の本文は取り込まず、事実（年・状況）だけを使う\n- バンド名・読みは Wikipedia 冒頭の表記に合わせた。改名・別名義は同じ1組に統合（例: A9=アリス九號.、ナイトメア=NIGHTMARE）\n\n| No | 名前 | 結成 | 活動状況 | 出典 | 備考 |\n|---|---|---|---|---|---|\n`
bands.forEach((b, i) => { md += `| ${i + 1} | ${b.name} | ${b.formed ?? '不明'} | ${SL[b.status] ?? '不明'} | ${b.sources.map(s => `[${s.label}](${s.url})`).join(' / ')} | ${b.note || ''} |\n` })
fs.writeFileSync(new URL('../data/sources.md', import.meta.url), md)
let im = `# 写真の出典・ライセンス（確認日 ${CHECKED}）\n\nすべて Wikimedia Commons のファイルページでライセンスと説明（そのバンドの実演・写真であること）を確かめた物。長辺600pxの webp に縮小し、カードの窓に合わせてトリミング・彩度を少し落として使っている（改変）。CC BY-SA の物は、改変した画像も同じライセンスで提供する。公式写真・ロゴ・ジャケット・MV・他サイトの画像は使っていない。\n\n| バンド | ファイルページ | 作者 | ライセンス | 確認日 |\n|---|---|---|---|---|\n`
bands.filter(b => b.image).forEach(b => { im += `| ${b.name} | [${b.image.title}](${b.image.fileUrl}) | ${b.image.author} | [${b.image.license}](${b.image.licenseUrl}) | ${b.image.checked} |\n` })
fs.writeFileSync(new URL('../data/images.md', import.meta.url), im)
let cr = `# CREDITS\n\n## 写真（Wikimedia Commons）\n\n`
bands.filter(b => b.image).forEach(b => { cr += `- ${b.name}: ${b.image.author} / [${b.image.license}](${b.image.licenseUrl}) / ${b.image.fileUrl}\n` })
cr += `\n縮小・トリミング・彩度調整あり。CC BY-SA の写真を使ったカード画像は同じ CC BY-SA で提供する。\n\n## 音\n\n`
const old = fs.readFileSync(new URL('../CREDITS.md', import.meta.url), 'utf8').split('\n').filter(l => l.startsWith('- snd/')).join('\n')
cr += old + '\n\n## 文字\n\nShippori Mincho B1・Zen Kaku Gothic New（SIL Open Font License・Google Fonts）\n'
fs.writeFileSync(new URL('../CREDITS.md', import.meta.url), cr)
console.log('bands', bands.length, 'images', bands.filter(b => b.image).length, 'status null', bands.filter(b => !b.status).length, 'formed null', bands.filter(b => b.formed == null).length)
