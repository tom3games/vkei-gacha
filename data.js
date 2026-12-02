// V系ガチャ: 文言・レアリティ・抽選（ブラウザと sim.mjs の両方で読む。副作用なし）
var VK = {};
VK.RAR = [
  { k: 'N',   p: 50 },
  { k: 'R',   p: 30 },
  { k: 'SR',  p: 12 },
  { k: 'SSR', p: 6 },
  { k: 'UR',  p: 1.5 },
  { k: 'LR',  p: 0.5 }
];
VK.rand = function () {
  try { var a = new Uint32Array(1); (self.crypto || window.crypto).getRandomValues(a); return a[0] / 4294967296 } catch (e) { return Math.random() }
};
// 刷り（レアリティ）はカードに付く。どのバンドも N〜LR のどれでも出る
VK.rollRarity = function (r) {
  var x = (r == null ? VK.rand() : r) * 100, acc = 0;
  for (var i = 0; i < VK.RAR.length; i++) { acc += VK.RAR[i].p; if (x < acc) return i }
  return 0;
};
// バンドは全組が同じ確率（知名度で重みを付けない）
VK.rollBand = function (n, r) { return Math.min(n - 1, Math.floor((r == null ? VK.rand() : r) * n)) };

VK.T = {
  ja: {
    title: 'V系ガチャ', sub: 'VISUAL KEI GACHA', tag: '実在のヴィジュアル系バンドを、カードにして引く。',
    one: '1連', ten: '10連', tabGacha: 'ガチャ', tabZukan: '図鑑', tabHow: '遊び方',
    drawn: '引いた回数', owned: '図鑑', unit: '組', again1: 'もう一回', again10: 'もう一回 10連',
    tapFlip: 'タップでめくる', skip: 'スキップ', flipAll: '全部めくる', next: 'つぎ',
    isNew: 'NEW', up: '刷り更新', dup: '重複',
    share: 'Xで共有', save: '画像を保存', toZukan: '図鑑へ', close: '閉じる',
    zukanTitle: '図鑑', search: 'バンド名で探す', all: 'すべて', got: '獲得', not: '未獲得',
    noHit: '見つかりません', locked: '未獲得',
    formed: '結成', status: '活動', checked: '確認日', sources: '出典', unknown: '不明',
    st_active: '活動中', st_hiatus: '休止中', st_disbanded: '解散', st_reunion: '再結成', st_null: '確認中',
    best: '最高の刷り', count: '枚数', credit: '写真', creditNone: '写真なし（オリジナルの文字組みカード）',
    noteRar: 'レアリティはカードの刷りの違いで、バンドの優劣ではありません。',
    noteFan: '非公式のファンメイドです。各バンド・所属事務所とは関係ありません。',
    howTitle: '遊び方',
    how1: 'ガチャを引くと、実在のヴィジュアル系バンドのカードが出ます。バンドはどれも同じ確率です。',
    how2: 'レアリティ（N〜LR）はカードの「刷り」に付きます。どのバンドも、どの刷りでも出ます。人気や実力の順位ではありません。',
    how3: '引いたバンドは図鑑に載ります。同じバンドは枚数と、引いた中で一番高い刷りを記録します。',
    how4: '結果は画像にして保存、またはXで共有できます。記録はこの端末のブラウザにだけ残ります（ログイン・課金なし）。',
    how5: 'バンド名・結成年・活動状況は、公式サイトや百科事典などで確かめた事実だけを載せています（確認日つき）。分からない項目は「不明」です。写真は自由に使えるライセンスの物だけで、無い場合は文字だけのカードです。',
    rates: '刷りの出る確率', credits: '写真のクレジット', fanOnly: '公式写真・ロゴ・ジャケット・MV画像は使っていません。',
    shareText: function (b, r, n) { return n > 1 ? 'V系ガチャを10連で引いたら、' + r + 'が出た。\n' : 'V系ガチャで' + b + 'の' + r + 'を引いた。\n' },
    shareTag: '#V系ガチャ',
    rarityLabel: '刷り', more: '他のバカゲーも遊ぶ',
    dataNote: '収録', langBtn: 'EN',
    mute: '音', saved: '保存しました', failedSave: '保存できませんでした',
    loading: '幕が上がる', openSrc: '出典を開く'
  },
  en: {
    title: 'Visual Kei Gacha', sub: 'V系ガチャ', tag: 'Pull real Japanese visual kei bands as collectible cards.',
    one: 'Pull 1', ten: 'Pull 10', tabGacha: 'Gacha', tabZukan: 'Collection', tabHow: 'How to',
    drawn: 'Pulls', owned: 'Collected', unit: '', again1: 'Pull again', again10: 'Pull 10 again',
    tapFlip: 'Tap to flip', skip: 'Skip', flipAll: 'Flip all', next: 'Next',
    isNew: 'NEW', up: 'Rarity up', dup: 'Duplicate',
    share: 'Share on X', save: 'Save image', toZukan: 'Collection', close: 'Close',
    zukanTitle: 'Collection', search: 'Search by band name', all: 'All', got: 'Owned', not: 'Missing',
    noHit: 'No match', locked: 'Not yet',
    formed: 'Formed', status: 'Status', checked: 'Checked', sources: 'Sources', unknown: 'Unknown',
    st_active: 'Active', st_hiatus: 'On hiatus', st_disbanded: 'Disbanded', st_reunion: 'Reunited', st_null: 'Checking',
    best: 'Best print', count: 'Copies', credit: 'Photo', creditNone: 'No photo (typographic card)',
    noteRar: 'Rarity is the card print, not a ranking of the bands.',
    noteFan: 'Unofficial fan-made game. Not affiliated with any band or agency.',
    howTitle: 'How to play',
    how1: 'Pull the gacha to get cards of real visual kei bands. Every band has the same chance.',
    how2: 'Rarity (N to LR) belongs to the card print. Any band can come in any print. It is not a ranking of popularity or skill.',
    how3: 'Bands you pull are added to the collection with the number of copies and the highest print you have pulled.',
    how4: 'Save the result as an image or share it on X. Progress stays in this browser only. No login, no payments.',
    how5: 'Names, formation years and status are facts checked against official sites and encyclopedias (with the check date). Unknown items say Unknown. Photos are only freely licensed ones; otherwise the card is text only.',
    rates: 'Print rates', credits: 'Photo credits', fanOnly: 'No official photos, logos, jackets or music-video images are used.',
    shareText: function (b, r, n) { return n > 1 ? 'I pulled 10 in Visual Kei Gacha and got ' + r + '.\n' : 'I pulled ' + b + ' (' + r + ') in Visual Kei Gacha.\n' },
    shareTag: '#VisualKei',
    rarityLabel: 'Print', more: 'Play more mini games',
    dataNote: 'Bands', langBtn: 'JA',
    mute: 'Sound', saved: 'Saved', failedSave: 'Could not save',
    loading: 'Curtain up', openSrc: 'Open source'
  }
};
if (typeof module !== 'undefined') module.exports = VK;
