// V系ガチャ 本体。データは data/bands.json、抽選は data.js、カードの絵は card.js
(function () {
  'use strict';
  window.__jsUp = true;
  var VERSION = 3, KEY = 'vkeiGacha1';
  var SITE = 'https://tom3games.com/play/vkei-gacha/';
  var $ = function (id) { return document.getElementById(id) };
  var S = { draws: 0, own: {}, lang: null, mute: false };
  var B = [], T = VK.T.ja, imgs = {}, soundCalls = 0;
  var qs = new URLSearchParams(location.search);

  function load() { try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.own) { S.draws = j.draws | 0; S.own = j.own; S.lang = j.lang || null; S.mute = !!j.mute } } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ draws: S.draws, own: S.own, lang: S.lang, mute: S.mute })) } catch (e) {} }
  function toast(s) { var el = $('toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.remove('on') }, 1800) }

  // ---- 音 ----
  var sndDef = { slide: ['snd/slide1.mp3', 'snd/slide2.mp3', 'snd/slide3.mp3'], place: ['snd/place1.mp3', 'snd/place2.mp3'], open: ['snd/open1.mp3', 'snd/open2.mp3'], ding: 'snd/ding.mp3', gong: ['snd/gong1.mp3', 'snd/gong2.mp3'], thunder: 'snd/thunder.mp3' };
  function play(n, o) { soundCalls++; try { Snd.play(n, o) } catch (e) {} }
  function sndFor(ri) {
    if (ri === 0) play('slide', { vol: .8 });
    else if (ri === 1) { play('slide', { vol: .8 }); play('ding', { vol: .35, delay: .12 }) }
    else if (ri === 2) { play('place', { vol: .9 }); play('ding', { vol: .6, delay: .1 }) }
    else if (ri === 3) { play('place'); play('gong', { vol: .55, delay: .05 }) }
    else if (ri === 4) { play('gong', { vol: .8 }); play('thunder', { vol: .35, delay: .1 }); play('ding', { vol: .5, delay: .3 }) }
    else { play('gong', { vol: 1 }); play('thunder', { vol: .7 }); play('ding', { vol: .7, delay: .35 }) }
  }

  // ---- 画像 ----
  function getImg(b, cb) {
    if (!b.image || !b.image.src) return null;
    var e = imgs[b.id];
    if (!e) {
      e = imgs[b.id] = { img: new Image(), cbs: [] };
      e.img.onload = function () { e.cbs.splice(0).forEach(function (f) { f() }) };
      e.img.onerror = function () { e.bad = true; e.cbs.length = 0 };
      e.img.src = b.image.src;
    }
    if (e.bad) return null;
    if (!(e.img.complete && e.img.naturalWidth) && cb) e.cbs.push(cb);
    return e.img;
  }
  function imgReady(b) { return new Promise(function (ok) { var i = getImg(b, function () { ok() }); if (!i || (i.complete && i.naturalWidth)) ok(); else setTimeout(ok, 4000) }) }

  // ---- カードを canvas に ----
  function paint(cv, b, ri, opts) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    var pw = Math.round(w * dpr), ph = Math.round(pw * 7 / 5);
    if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph }
    var ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, pw, ph);
    opts = opts || {};
    var o = { T: T, small: opts.small, silhouette: opts.silhouette };
    o.img = opts.silhouette ? null : getImg(b, function () { paint(cv, b, ri, opts) });
    Card.draw(ctx, pw, ph, b, ri, b.no, o);
    cv.dataset.band = b.id; cv.dataset.ri = ri; cv.dataset.drawn = '1';
  }

  // ---- 画面切替 ----
  var tab = 'gacha';
  function setTab(t) {
    tab = t;
    $('vHome').hidden = t !== 'gacha'; $('vZukan').hidden = t !== 'zukan';
    $('nGacha').classList.toggle('on', t === 'gacha'); $('nZukan').classList.toggle('on', t === 'zukan');
    if (t === 'zukan') renderZukan();
    if (t === 'gacha') renderHome();
  }
  function ownedCount() { return Object.keys(S.own).filter(function (k) { return B.some(function (b) { return b.id === k }) }).length }

  function applyLang() {
    T = VK.T[S.lang]; document.documentElement.lang = S.lang;
    document.title = S.lang === 'ja' ? 'V系ガチャ | ヴィジュアル系バンドのカードを引く無料ブラウザゲーム' : 'Visual Kei Gacha | Pull real visual kei bands as cards';
    var ht = $('hTitle');
    if (S.lang === 'ja') { ht.innerHTML = '<b>V</b>系ガチャ'; ht.style.writingMode = '' ; ht.style.fontSize = '' }
    else { ht.innerHTML = '<b>V</b>ISUAL KEI<br>GACHA'; ht.style.writingMode = 'horizontal-tb'; ht.style.fontSize = '34px'; ht.style.letterSpacing = '.04em'; ht.style.lineHeight = '1.1' }
    $('hSub').textContent = T.sub; $('hTag').textContent = T.tag;
    $('sDrawnL').textContent = T.drawn; $('sOwnL').textContent = T.owned;
    $('bOne').textContent = T.one; $('bTen').textContent = T.ten;
    $('hNotes').innerHTML = T.noteRar + '<br>' + T.noteFan;
    $('nGacha').textContent = T.tabGacha; $('nZukan').textContent = T.tabZukan; $('nHow').textContent = T.tabHow;
    $('zTitle').textContent = T.zukanTitle; $('zSearch').placeholder = T.search;
    $('bLang').textContent = T.langBtn; $('ldText').textContent = T.loading;
    $('bSkip').textContent = T.skip; $('bSave').textContent = T.save; $('bToZukan').textContent = T.toZukan;
    $('bShare').setAttribute('aria-label', T.share);
    buildChips(); renderHome();
    if (tab === 'zukan') renderZukan();
  }
  function renderHome() {
    $('sDrawn').textContent = S.draws; $('sOwn').textContent = ownedCount() + '/' + B.length;
  }

  // ---- 図鑑 ----
  var zFilter = 'all', zQ = '';
  function buildChips() {
    var c = $('zChips'); c.innerHTML = '';
    [['all', T.all], ['got', T.got], ['not', T.not]].forEach(function (a) {
      var b = document.createElement('button'); b.textContent = a[1]; b.className = zFilter === a[0] ? 'on' : '';
      b.onclick = function () { zFilter = a[0]; buildChips(); renderZukan() }; c.appendChild(b);
    });
  }
  function norm(s) { return (s || '').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 96) }).replace(/[\s\-_.・'’◇≠:,]/g, '') }
  var io = null;
  function renderZukan() {
    var own = ownedCount(), pct = B.length ? own / B.length * 100 : 0;
    $('zRate').textContent = pct.toFixed(pct < 10 && pct > 0 ? 1 : 0) + '%';
    $('zCount').textContent = own + ' / ' + B.length + (T.unit ? ' ' + T.unit : '');
    $('zBarI').style.width = pct + '%';
    var g = $('zGrid'); g.innerHTML = ''; if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var cv = e.target; io.unobserve(cv); var b = B[+cv.dataset.i]; var o = S.own[b.id]; paint(cv, b, o ? o.best : 0, o ? { small: true } : { silhouette: true }) } }) }, { root: g, rootMargin: '200px' });
    var q = norm(zQ), n = 0;
    B.forEach(function (b, i) {
      var o = S.own[b.id];
      if (zFilter === 'got' && !o) return; if (zFilter === 'not' && o) return;
      if (q && ![b.name, b.reading, b.latin].concat(b.aka || []).some(function (x) { return norm(x).indexOf(q) >= 0 })) return;
      n++;
      var cell = document.createElement('button'); cell.className = 'zc' + (o ? '' : ' lock');
      var cv = document.createElement('canvas'); cv.dataset.i = i; cell.appendChild(cv);
      var nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = o || q ? b.name : 'No.' + String(b.no).padStart(3, '0'); cell.appendChild(nm);
      var sb = document.createElement('div'); sb.className = 'sb';
      sb.textContent = o ? Card.STY[o.best].k + (o.n > 1 ? ' ×' + o.n : '') : T.locked; cell.appendChild(sb);
      cell.onclick = function () { openDetail(b) };
      g.appendChild(cell); io.observe(cv);
    });
    if (!n) { var e = document.createElement('div'); e.className = 'zEmpty'; e.textContent = T.noHit; g.appendChild(e) }
  }

  // ---- 詳細 ----
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, '') } catch (e) { return u } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] }) }
  function openDetail(b, ri) {
    var o = S.own[b.id];
    if (!o && ri == null) { // 未獲得は番号だけ
      $('detIn').innerHTML = '<h3>No.' + String(b.no).padStart(3, '0') + '</h3><p>' + esc(T.locked) + '</p>';
      $('sDetail').hidden = false; return;
    }
    var show = ri != null ? ri : o.best;
    var c = (o && o.c) || [0, 0, 0, 0, 0, 0];
    var rc = Card.STY.map(function (s, i) { return '<i class="' + (c[i] ? '' : 'z') + '">' + s.k + (c[i] ? '×' + c[i] : '') + '</i>' }).join('');
    var src = (b.sources || []).map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label || host(s.url)) + '</a>' }).join(' / ');
    var cred = b.image ? esc(T.credit) + ': <a href="' + esc(b.image.fileUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(b.image.author) + '</a> / <a href="' + esc(b.image.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(b.image.license) + '</a>' + (/SA/.test(b.image.license) ? (S.lang === 'ja' ? '（加工して使用。同じライセンスで提供）' : ' (modified; shared under the same license)') : (S.lang === 'ja' ? '（縮小・トリミング）' : ' (resized and cropped)')) : esc(T.creditNone);
    $('detIn').innerHTML = '<div class="dWrap"><canvas id="dCv"></canvas><div class="dInfo"><h3>' + esc(b.name) + '</h3>' +
      (b.reading || b.latin ? '<div class="dl">' + esc(b.reading || b.latin) + '</div>' : '') +
      '<div class="dl"><span>' + T.formed + '</span>' + (b.formed == null ? T.unknown : b.formed) + '</div>' +
      '<div class="dl"><span>' + T.status + '</span>' + esc(T['st_' + b.status] || T.unknown) + '</div>' +
      '<div class="dl"><span>' + T.checked + '</span>' + esc(b.checked || '') + '</div>' +
      '<div class="rc">' + rc + '</div></div></div>' +
      '<small>' + T.sources + ': ' + src + '</small><small>' + cred + '</small><small>' + T.noteRar + '</small>';
    $('sDetail').hidden = false;
    requestAnimationFrame(function () { paint($('dCv'), b, show) });
  }

  // ---- 遊び方 ----
  function openHow() {
    var rates = VK.RAR.map(function (r) { return '<div><b>' + r.k + '</b>' + r.p + '%</div>' }).join('');
    var creds = B.filter(function (b) { return b.image }).map(function (b) { var i = b.image; return '<a href="' + esc(i.fileUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(b.name) + '</a>: ' + esc(i.author) + ' / ' + esc(i.license) }).join('<br>');
    $('howIn').innerHTML = '<h3>' + T.howTitle + '</h3><ul><li>' + [T.how1, T.how2, T.how3, T.how4, T.how5].join('</li><li>') + '</li></ul>' +
      '<p>' + T.rates + '</p><div class="rt">' + rates + '</div><p>' + T.noteRar + '<br>' + T.noteFan + '<br>' + T.fanOnly + '</p>' +
      (creds ? '<small>' + T.credits + '<br>' + creds + '</small>' : '');
    $('sHow').hidden = false;
  }

  // ---- 抽選 ----
  function roll(n) {
    var res = [];
    for (var i = 0; i < n; i++) {
      var bi = VK.rollBand(B.length), ri = VK.rollRarity(), b = B[bi], o = S.own[b.id];
      var isNew = !o, up = !!o && ri > o.best;
      if (!o) o = S.own[b.id] = { n: 0, best: ri, c: [0, 0, 0, 0, 0, 0] };
      o.n++; o.c[ri]++; if (ri > o.best) o.best = ri;
      res.push({ bi: bi, ri: ri, isNew: isNew, up: up });
    }
    S.draws += n; save(); renderHome();
    // 刷りの低い順に見せる（一番いいのを最後に）
    res.sort(function (a, b) { return a.ri - b.ri });
    return res;
  }

  // ---- 結果の演出 ----
  var R = null, again = 10;
  function glowFor(ri) {
    var st = Card.STY[ri], a = [.10, .22, .32, .42, .55, .7][ri];
    var hex = st.glow, r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return 'radial-gradient(closest-side at 50% 46%, rgba(' + r + ',' + g + ',' + b + ',' + a + '), rgba(' + r + ',' + g + ',' + b + ',0) 90%)';
  }
  function startDraw(n) {
    Snd.init(); try { Snd.setMute(S.mute) } catch (e) {}
    again = n;
    var res = roll(n);
    showReveal(res);
  }
  function showReveal(res) {
    R = { res: res, i: 0, phase: 'back', done: false, token: Math.random() };
    $('vReveal').hidden = false; $('navWrap').hidden = true; $('corner').hidden = true;
    $('rBtns').hidden = true; $('thumbs').hidden = res.length < 2; $('rBadges').innerHTML = '';
    $('bAgain').textContent = again === 1 ? T.again1 : T.again10;
    $('bSkip').hidden = false; $('bSkip').textContent = res.length > 1 ? T.skip : T.skip;
    buildThumbs(); play('open');
    showBack(0, true);
  }
  function buildThumbs() {
    var t = $('thumbs'); t.innerHTML = '';
    R.res.forEach(function (r, i) {
      var b = document.createElement('button'); b.className = 'th hid'; var cv = document.createElement('canvas'); b.appendChild(cv);
      b.onclick = function () { if (R.done) focusCard(i) }; t.appendChild(b);
    });
  }
  function thumbReveal(i) {
    var th = $('thumbs').children[i]; if (!th) return; th.classList.remove('hid');
    var r = R.res[i]; paint(th.firstChild, B[r.bi], r.ri, { small: true });
    if (r.isNew) { var n = document.createElement('b'); n.textContent = 'N'; th.appendChild(n) }
  }
  function layoutFace(i) {
    var r = R.res[i], b = B[r.bi];
    var fb = $('flipBox'); fb.classList.toggle('foil', r.ri >= 4);
    requestAnimationFrame(function () { paint($('rCv'), b, r.ri) });
  }
  function showBack(i, intro) {
    R.i = i; R.phase = 'back';
    var r = R.res[i], fb = $('flipBox');
    fb.style.transition = 'none'; fb.classList.remove('shown'); void fb.offsetWidth; fb.style.transition = '';
    fb.style.opacity = intro ? 0 : 1; fb.style.transform = '';
    $('rGlow').style.background = glowFor(r.ri);
    $('rCnt').textContent = (i + 1) + ' / ' + R.res.length; $('rCnt').style.visibility = R.res.length > 1 ? 'visible' : 'hidden';
    $('rBadges').innerHTML = ''; $('rHint').textContent = T.tapFlip; $('rHint').hidden = false;
    $('thumbs').querySelectorAll('.th').forEach(function (e, k) { e.classList.toggle('cur', k === i) });
    layoutFace(i);
    if (intro) setTimeout(function () { fb.style.opacity = 1; if (R.res.length === 1) autoFlip(R.token) }, 550);
    else if (R.res.length === 1) autoFlip(R.token);
  }
  function autoFlip(tok) { setTimeout(function () { if (R && R.token === tok && R.phase === 'back') flip() }, 1100) }
  function flip() {
    if (!R || R.phase !== 'back') return;
    R.phase = 'face'; var r = R.res[R.i];
    $('flipBox').classList.add('shown'); $('rHint').hidden = true;
    sndFor(r.ri);
    var bd = '';
    if (r.isNew) bd += '<i>' + T.isNew + '</i>'; else if (r.up) bd += '<i class="up">' + T.up + '</i>';
    $('rBadges').innerHTML = bd;
    thumbReveal(R.i);
    $('rGlow').style.background = glowFor(r.ri);
    if (R.i === R.res.length - 1) finish();
    else $('rHint').hidden = false, $('rHint').textContent = T.next;
  }
  function next() {
    if (!R) return;
    if (R.phase === 'back') return flip();
    if (R.phase === 'face' && !R.done) showBack(R.i + 1, false);
  }
  function revealAll() {
    if (!R || R.done) return;
    for (var i = 0; i < R.res.length; i++) thumbReveal(i);
    R.i = R.res.length - 1; R.phase = 'face';
    var fb = $('flipBox'); fb.style.transition = 'none'; layoutFace(R.i); fb.classList.add('shown'); fb.style.opacity = 1; void fb.offsetWidth; fb.style.transition = '';
    var r = R.res[R.i]; sndFor(r.ri);
    $('rBadges').innerHTML = r.isNew ? '<i>' + T.isNew + '</i>' : r.up ? '<i class="up">' + T.up + '</i>' : '';
    $('rGlow').style.background = glowFor(r.ri); $('rHint').hidden = true;
    finish();
  }
  function finish() {
    R.done = true; $('bSkip').hidden = true; $('rBtns').hidden = false; $('rCnt').style.visibility = 'visible';
    $('rCnt').textContent = R.res.length > 1 ? T.ten : '';
    $('thumbs').querySelectorAll('.th').forEach(function (e, k) { e.classList.toggle('cur', k === R.i) });
    prepShare();
  }
  function focusCard(i) {
    R.i = i; var r = R.res[i], fb = $('flipBox');
    fb.style.transition = 'none'; layoutFace(i); fb.classList.add('shown'); void fb.offsetWidth; fb.style.transition = '';
    $('rBadges').innerHTML = r.isNew ? '<i>' + T.isNew + '</i>' : r.up ? '<i class="up">' + T.up + '</i>' : '';
    $('rGlow').style.background = glowFor(r.ri);
    $('thumbs').querySelectorAll('.th').forEach(function (e, k) { e.classList.toggle('cur', k === i) });
  }
  function closeReveal() { R = null; $('vReveal').hidden = true; $('navWrap').hidden = false; $('corner').hidden = false; shareBlob = null }

  // ---- 共有画像 ----
  var shareBlob = null, shareP = null;
  async function makeShareCanvas(res) {
    var Wc = 1200, Hc = 675, cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc;
    var ctx = cv.getContext('2d');
    await Promise.all(res.map(function (r) { return imgReady(B[r.bi]) }));
    ctx.fillStyle = '#0b090a'; ctx.fillRect(0, 0, Wc, Hc);
    ctx.fillStyle = 'rgba(255,255,255,.022)'; for (var x = 0; x < Wc; x += 9) ctx.fillRect(x, 0, 1, Hc);
    var gr = ctx.createRadialGradient(Wc * .3, Hc * 1.1, 10, Wc * .3, Hc * 1.1, 700); gr.addColorStop(0, 'rgba(160,24,48,.42)'); gr.addColorStop(1, 'rgba(160,24,48,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, Wc, Hc);
    var best = res[res.length - 1], bs = Card.STY[best.ri];
    var ja = S.lang === 'ja';
    // 左: 題と結果
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    ctx.fillStyle = '#ece8e6'; ctx.font = '800 54px ' + Card.SERIF; ctx.fillText(ja ? 'V系ガチャ' : 'Visual Kei', 48, 100);
    if (!ja) ctx.fillText('Gacha', 48, 160);
    ctx.fillStyle = '#e23b57'; ctx.fillRect(48, ja ? 124 : 184, 64, 3);
    ctx.fillStyle = '#c3c7cf'; ctx.font = '700 17px ' + Card.SANS; ctx.fillText(ja ? (res.length > 1 ? '10連の結果' : '1連の結果') : (res.length > 1 ? 'Result of 10 pulls' : 'Result of 1 pull'), 48, ja ? 160 : 220);
    var counts = [0, 0, 0, 0, 0, 0]; res.forEach(function (r) { counts[r.ri]++ });
    var yy = 300;
    for (var k = 5; k >= 0; k--) if (counts[k]) { ctx.fillStyle = k >= 3 ? '#ffffff' : '#9d979a'; ctx.font = '800 ' + (k === best.ri ? 46 : 28) + 'px ' + Card.SERIF; ctx.fillText(Card.STY[k].k + '  ×' + counts[k], 48, yy); yy += k === best.ri ? 56 : 40 }
    ctx.fillStyle = '#7d777a'; ctx.font = '500 12.5px ' + Card.SANS; ctx.fillText(ja ? '非公式のファンメイド。各バンド・所属事務所とは関係ありません。' : 'Unofficial fan-made. Not affiliated with any band or agency.', 48, Hc - 52);
    ctx.fillText(ja ? 'レアリティはカードの刷りの違いで、バンドの優劣ではありません。' : 'Rarity is the card print, not a ranking of the bands.', 48, Hc - 32);
    ctx.fillStyle = '#c3c7cf'; ctx.font = '700 14px ' + Card.SANS; ctx.fillText('tom3games.com/play/vkei-gacha', 48, Hc - 76);
    // 右: カード
    var n = res.length;
    if (n === 1) {
      var h1 = 600, w1 = h1 * 5 / 7, x1 = 640, y1 = (Hc - h1) / 2;
      ctx.save(); ctx.translate(x1, y1); Card.draw(ctx, w1, h1, B[res[0].bi], res[0].ri, B[res[0].bi].no, { T: T, img: getImg(B[res[0].bi]) }); ctx.restore();
      // 名前を横に
    } else {
      var cw = 150, ch = 210, gx = 12, gy = 14, x0 = 1200 - 48 - (5 * cw + 4 * gx), y0 = (Hc - (2 * ch + gy)) / 2 - 8;
      // 左の領域との重なりを避けるため幅は固定
      res.forEach(function (r, i) {
        var col = i % 5, row = Math.floor(i / 5), b = B[r.bi];
        ctx.save(); ctx.translate(x0 + col * (cw + gx), y0 + row * (ch + gy)); Card.draw(ctx, cw, ch, b, r.ri, b.no, { T: T, img: getImg(b), small: true }); ctx.restore();
      });
    }
    // 写真クレジット（自由ライセンスの表示）
    var cr = []; res.forEach(function (r) { var b = B[r.bi]; if (b.image && cr.indexOf(b.id) < 0 && getImg(b) && getImg(b).complete) cr.push(b.id) });
    if (cr.length) {
      var line = (ja ? '写真: ' : 'Photos: ') + cr.map(function (id) { var b = B.filter(function (x) { return x.id === id })[0]; return b.name + ' / ' + b.image.author + ' (' + b.image.license + ')' }).join(' ; ');
      ctx.fillStyle = '#8d8689'; ctx.font = '500 10px ' + Card.SANS; ctx.textAlign = 'right';
      var maxw = 700; while (ctx.measureText(line).width > maxw && line.length > 10) line = line.slice(0, -4) + '…';
      ctx.fillText(line, Wc - 48, Hc - 14);
    }
    return cv;
  }
  function prepShare() {
    shareBlob = null; var tok = R && R.token, res = R.res;
    shareP = makeShareCanvas(res).then(function (cv) { return new Promise(function (ok) { cv.toBlob(function (b) { if (R && R.token === tok) shareBlob = b; ok(b) }, 'image/png') }) });
  }
  function shareText() {
    var r = R.res[R.res.length - 1], b = B[r.bi];
    return T.shareText(b.name, Card.STY[r.ri].k, R.res.length) + T.shareTag;
  }
  function fileFor(blob) { return new File([blob], 'vkei-gacha.png', { type: 'image/png' }) }
  function download(blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vkei-gacha.png'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove() }, 500) }
  async function onSave() {
    var blob = shareBlob || await shareP; if (!blob) return toast(T.failedSave);
    try { var f = fileFor(blob); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return } } catch (e) { if (e && e.name === 'AbortError') return }
    download(blob); toast(T.saved);
  }
  async function onShare() {
    var text = shareText(), blob = shareBlob || await shareP;
    try { var f = fileFor(blob); if (blob && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: text, url: SITE }); return } } catch (e) { if (e && e.name === 'AbortError') return }
    if (blob) { download(blob); toast(T.saved) }
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(text) + '&url=' + encodeURIComponent(SITE), '_blank', 'noopener');
  }

  // ---- 起動 ----
  function setLd(p) { $('ldFill').style.height = Math.round(p * 100) + '%' }
  async function boot() {
    load(); var lq = qs.get('lang');
    S.lang = lq === 'en' || lq === 'ja' ? lq : (S.lang || ((navigator.language || 'ja').slice(0, 2) === 'ja' ? 'ja' : 'en'));
    T = VK.T[S.lang]; $('ldText').textContent = T.loading; setLd(.1);
    var done = 0, tot = 3; function step() { setLd(.1 + .85 * (++done / tot)) }
    var jb = fetch('data/bands.json?v=' + VERSION).then(function (r) { return r.json() }).then(function (j) { B = j.bands; B.forEach(function (b, i) { b.no = i + 1 }); step() });
    Snd.def(sndDef);
    await jb;
    var names = B.map(function (b) { return b.name + (b.reading || '') }).join('') + 'V系ガチャ結成活動中休止解散不明写真刷り';
    var fp = Promise.race([Promise.all([document.fonts.load('800 24px "Shippori Mincho B1"', names), document.fonts.load('500 14px "Shippori Mincho B1"', names), document.fonts.load('700 12px "Zen Kaku Gothic New"', names), document.fonts.load('500 12px "Zen Kaku Gothic New"', names)]), new Promise(function (r) { setTimeout(r, 3500) })]).catch(function () {});
    await fp; step(); step();
    applyLang(); setTab('gacha');
    window.__vkeiReady = true;
    var ld = $('loading'); ld.style.opacity = 0; setTimeout(function () { ld.hidden = true }, 380);
  }

  // ---- イベント ----
  function bind() {
    $('bOne').onclick = function () { startDraw(1) }; $('bTen').onclick = function () { startDraw(10) };
    $('nGacha').onclick = function () { setTab('gacha') }; $('nZukan').onclick = function () { setTab('zukan') }; $('nHow').onclick = openHow;
    $('bLang').onclick = function () { S.lang = S.lang === 'ja' ? 'en' : 'ja'; save(); applyLang() };
    $('bMute').onclick = function () { S.mute = !S.mute; save(); try { Snd.setMute(S.mute) } catch (e) {} $('bMute').style.opacity = S.mute ? .45 : 1 };
    $('bMute').style.opacity = S.mute ? .45 : 1;
    document.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = function () { b.closest('.sheet').hidden = true } });
    ['sHow', 'sDetail'].forEach(function (id) { $(id).addEventListener('click', function (e) { if (e.target === $(id)) $(id).hidden = true }) });
    $('rStage').addEventListener('click', function () {
      if (!R) return;
      if (R.done) { var r = R.res[R.i]; openDetail(B[r.bi], r.ri); return }
      next();
    });
    $('bSkip').onclick = function () { revealAll() };
    $('bAgain').onclick = function () { var n = again; closeReveal(); startDraw(n) };
    $('bShare').onclick = onShare; $('bSave').onclick = onSave;
    $('bToZukan').onclick = function () { closeReveal(); setTab('zukan') };
    $('zSearch').addEventListener('input', function (e) { zQ = e.target.value; renderZukan() });
    window.addEventListener('resize', function () { if (R && !$('vReveal').hidden) layoutFace(R.i) });
    window.addEventListener('pagehide', function () { try { Snd.sleep() } catch (e) {} });
    document.addEventListener('visibilitychange', function () { try { if (document.hidden) Snd.sleep() } catch (e) {} });
    document.addEventListener('pointerdown', function () { try { if (Snd.away) Snd.wake() } catch (e) {} }, true);
  }

  // 検査用の窓口
  window.vk = {
    get S() { return S }, get B() { return B }, get R() { return R }, get soundCalls() { return soundCalls },
    draw: startDraw, roll: roll,
    // 指定の結果を見せる（スクショ・検査用）: [{bi,ri}]
    show: function (list, n) { again = n || list.length; var res = list.map(function (x) { return { bi: x.bi, ri: x.ri, isNew: !!x.isNew, up: !!x.up } }); res.sort(function (a, b) { return a.ri - b.ri }); showReveal(res) },
    flip: flip, next: next, revealAll: revealAll, setTab: setTab, openDetail: openDetail, openHow: openHow,
    shareCanvas: function (res) { return makeShareCanvas(res) }, reset: function () { S.draws = 0; S.own = {}; save(); renderHome() },
    save: save
  };
  bind();
  boot().catch(function (e) { var d = document.createElement('div'); d.id = 'boot-err'; d.textContent = 'boot: ' + (e && e.message || e); document.body.appendChild(d) });
})();
