// カードの描画（canvas）。画面・図鑑・結果画像で同じ関数を使う。オリジナルの枠と文字組みだけ。写真は自由ライセンスの物がある時だけ窓に入れる
var Card = (function () {
  var SERIF = '"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif';
  var SANS = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif';
  var W0 = 300, H0 = 420;
  // 刷りごとの色。色みは 黒・深紅・銀 と、SR の藍だけ
  var STY = [
    { k: 'N',   bg: '#0e0c0d', line: '#7a7377', ink: '#e4dfdd', acc: '#a39da0', glow: '#4b4548' },
    { k: 'R',   bg: '#0e0d0f', line: '#b9bdc6', ink: '#eceaea', acc: '#c9ccd3', glow: '#aeb3bf' },
    { k: 'SR',  bg: '#0a0d18', line: '#5878c4', ink: '#eef0f6', acc: '#9db4e6', glow: '#5878c4' },
    { k: 'SSR', bg: '#150608', line: '#b3243a', ink: '#f6ecec', acc: '#d9dbe0', glow: '#c42a43' },
    { k: 'UR',  bg: '#190710', line: '#d23a52', ink: '#fbf1f1', acc: '#e4e6ea', glow: '#e23b57' },
    { k: 'LR',  bg: '#2a0813', line: '#f0ecea', ink: '#ffffff', acc: '#ffffff', glow: '#ff4a63' }
  ];
  function isCJK(s) { return /[぀-ヿ㐀-鿿＀-￯]/.test(s) }
  function fit(ctx, text, font, maxW, maxPx, minPx) {
    var px = maxPx;
    while (px > minPx) { ctx.font = font.replace('#', px); if (ctx.measureText(text).width <= maxW) break; px -= 1 }
    return px;
  }
  function rr(ctx, x, y, w, h) { ctx.beginPath(); ctx.rect(x, y, w, h) }
  function metal(ctx, x0, y0, x1, y1, st) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    if (st.k === 'UR') { g.addColorStop(0, '#f2f3f6'); g.addColorStop(.35, '#a9adb7'); g.addColorStop(.55, '#d23a52'); g.addColorStop(1, '#eceef2') }
    else { g.addColorStop(0, '#ffffff'); g.addColorStop(.3, '#b8bcc6'); g.addColorStop(.6, '#e8365a'); g.addColorStop(1, '#f6f6f8') }
    return g;
  }
  function corners(ctx, x, y, w, h, len, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
    [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]].forEach(function (c) {
      ctx.moveTo(c[0] + c[2] * len, c[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + c[3] * len);
    });
    ctx.stroke();
  }
  function diamond(ctx, cx, cy, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fill() }

  function frame(ctx, st, ri) {
    var k = st.k;
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, W0, H0);
    // 縦のうすい筋（幕のイメージ）。刷りが上がるほど少し濃く
    ctx.fillStyle = 'rgba(255,255,255,' + (0.018 + ri * 0.004) + ')';
    for (var x = 0; x < W0; x += 7) ctx.fillRect(x, 0, 1, H0);
    if (ri >= 3) { // 下からの深紅のにじみ
      var g = ctx.createLinearGradient(0, H0, 0, H0 * 0.45); g.addColorStop(0, 'rgba(170,20,45,' + (ri === 3 ? .30 : ri === 4 ? .38 : .55) + ')'); g.addColorStop(1, 'rgba(170,20,45,0)');
      ctx.fillStyle = g; ctx.fillRect(0, H0 * 0.45, W0, H0 * 0.55);
    }
    if (ri === 2) { var g2 = ctx.createLinearGradient(0, 0, 0, H0); g2.addColorStop(0, 'rgba(60,90,170,.22)'); g2.addColorStop(1, 'rgba(60,90,170,0)'); ctx.fillStyle = g2; ctx.fillRect(0, 0, W0, H0) }
    if (k === 'N') { ctx.strokeStyle = st.line; ctx.lineWidth = 1.5; rr(ctx, 9, 9, W0 - 18, H0 - 18); ctx.stroke() }
    else if (k === 'R') {
      ctx.strokeStyle = st.line; ctx.lineWidth = 2; rr(ctx, 8, 8, W0 - 16, H0 - 16); ctx.stroke();
      ctx.lineWidth = .8; rr(ctx, 13, 13, W0 - 26, H0 - 26); ctx.stroke();
    } else if (k === 'SR') {
      ctx.strokeStyle = st.line; ctx.lineWidth = 2.5; rr(ctx, 8, 8, W0 - 16, H0 - 16); ctx.stroke();
      ctx.strokeStyle = '#b9bdc6'; ctx.lineWidth = .8; rr(ctx, 14, 14, W0 - 28, H0 - 28); ctx.stroke();
      corners(ctx, 8, 8, W0 - 16, H0 - 16, 26, '#b9bdc6', 2.5);
    } else if (k === 'SSR') {
      ctx.strokeStyle = st.line; ctx.lineWidth = 4; rr(ctx, 8, 8, W0 - 16, H0 - 16); ctx.stroke();
      ctx.strokeStyle = '#c9ccd3'; ctx.lineWidth = .9; rr(ctx, 15, 15, W0 - 30, H0 - 30); ctx.stroke();
      corners(ctx, 8, 8, W0 - 16, H0 - 16, 34, '#e4e6ea', 3);
      diamond(ctx, W0 / 2, 8, 6, '#e4e6ea'); diamond(ctx, W0 / 2, H0 - 8, 6, '#e4e6ea');
    } else if (k === 'UR') {
      ctx.strokeStyle = metal(ctx, 0, 0, W0, H0, st); ctx.lineWidth = 5; rr(ctx, 8, 8, W0 - 16, H0 - 16); ctx.stroke();
      ctx.strokeStyle = '#d23a52'; ctx.lineWidth = 1; rr(ctx, 16, 16, W0 - 32, H0 - 32); ctx.stroke();
      corners(ctx, 8, 8, W0 - 16, H0 - 16, 42, '#ffffff', 3);
      [[8, 8], [W0 - 8, 8], [8, H0 - 8], [W0 - 8, H0 - 8], [W0 / 2, 8], [W0 / 2, H0 - 8]].forEach(function (p) { diamond(ctx, p[0], p[1], 6, '#ffffff') });
    } else { // LR
      ctx.strokeStyle = metal(ctx, 0, 0, W0, H0, st); ctx.lineWidth = 9; rr(ctx, 9, 9, W0 - 18, H0 - 18); ctx.stroke();
      ctx.strokeStyle = '#ff4a63'; ctx.lineWidth = 1.5; rr(ctx, 19, 19, W0 - 38, H0 - 38); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = .7; rr(ctx, 23, 23, W0 - 46, H0 - 46); ctx.stroke();
      corners(ctx, 9, 9, W0 - 18, H0 - 18, 52, '#ffffff', 3.5);
      [[9, 9], [W0 - 9, 9], [9, H0 - 9], [W0 - 9, H0 - 9], [W0 / 2, 9], [W0 / 2, H0 - 9]].forEach(function (p) { diamond(ctx, p[0], p[1], 8, '#ffffff') });
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(W0 / 2 - 60, 56, 120, .8);
    }
  }


  // ---- 写真が無いカードの図柄。バンドの事実（結成年）から決まる。似顔・ロゴ・バンドの絵は描かない ----
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
  var PAT = ['170,163,166', '196,200,208', '112,142,224', '232,72,96', '240,96,116', '255,236,240']   // 刷りごとの線の色（N R SR SSR UR LR）
  function era(f) { return f == null ? 4 : f <= 1989 ? 0 : f <= 1999 ? 1 : f <= 2009 ? 2 : 3 }
  function pattern(ctx, band, ri, x, y, w, h) {
    var r = rng(hash(band.id || band.name)), e = era(band.formed), col = PAT[ri], a = [.3, .28, .3, .34, .38, .42][ri];
    ctx.save(); rr(ctx, x, y, w, h); ctx.clip();
    if (e === 0) {          // 〜1989: モノクロ印刷の罫（横の細線と、太い縦帯が1本）
      for (var yy = y + r() * 4; yy < y + h; yy += 5) { ctx.fillStyle = 'rgba(' + col + ',' + (a * (0.35 + 0.65 * Math.abs(Math.sin(yy * .021 + r())))) + ')'; ctx.fillRect(x, yy, w, 1) }
      ctx.fillStyle = 'rgba(' + col + ',' + (a * .55) + ')'; ctx.fillRect(x + 20 + r() * (w - 80), y, 12 + r() * 12, h);
    } else if (e === 1) {   // 1990年代: コピー機の網点（ハーフトーン）
      var ang = (12 + r() * 30) * Math.PI / 180, cx = x + w * (r() < .5 ? .1 : .9), cy = y + h * (r() < .5 ? .1 : .9), sp = 9;
      ctx.translate(x + w / 2, y + h / 2); ctx.rotate(ang); ctx.translate(-(x + w / 2), -(y + h / 2));
      for (var gy = y - 60; gy < y + h + 60; gy += sp) for (var gx = x - 60; gx < x + w + 60; gx += sp) {
        var d = Math.hypot(gx - cx, gy - cy) / Math.hypot(w, h), rad = Math.max(0, (1 - d * 1.15)) * 4.3; if (rad < .5) continue;
        ctx.fillStyle = 'rgba(' + col + ',' + (a + .08) + ')'; ctx.beginPath(); ctx.arc(gx, gy, rad, 0, 6.2832); ctx.fill()
      }
    } else if (e === 2) {   // 2000年代: 斜めの格子（レース風）と交点の小さな菱
      var sp2 = 20 + Math.floor(r() * 5) * 2, ph = r() * sp2; ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = .8;
      for (var k = -h; k < w + h; k += sp2) { ctx.beginPath(); ctx.moveTo(x + k + ph, y); ctx.lineTo(x + k + ph + h, y + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + k + ph + h, y); ctx.lineTo(x + k + ph, y + h); ctx.stroke() }
      ctx.fillStyle = 'rgba(' + col + ',' + (a + .12) + ')';
      for (var j = -h; j < w + h; j += sp2 * 2) { var px = x + j + ph + h / 2; ctx.beginPath(); ctx.moveTo(px, y + h / 2 - 3); ctx.lineTo(px + 3, y + h / 2); ctx.lineTo(px, y + h / 2 + 3); ctx.lineTo(px - 3, y + h / 2); ctx.fill() }
    } else if (e === 3) {   // 2010年代〜: 外から寄せる同心円（波紋）
      var ox = x + w * (r() < .5 ? -.05 : 1.05), oy = y + h * (.2 + r() * .6); ctx.lineWidth = .9;
      for (var rd = 14, n = 0; rd < 520; rd += 13 + n * .35, n++) { ctx.strokeStyle = 'rgba(' + col + ',' + Math.max(.05, a * (1.15 - rd / 520)) + ')'; ctx.beginPath(); ctx.arc(ox, oy, rd, 0, 6.2832); ctx.stroke() }
    } else {                // 結成年が不明: 疎な斜線
      ctx.strokeStyle = 'rgba(' + col + ',' + (a * .8) + ')'; ctx.lineWidth = .8; var ang2 = (r() * 40 + 20) * Math.PI / 180;
      for (var q = -h; q < w + h; q += 26) { ctx.beginPath(); ctx.moveTo(x + q, y + h); ctx.lineTo(x + q + h * Math.tan(ang2), y); ctx.stroke() }
    }
    ctx.restore();
  }
  // 結成年の大きな数字（窓の下に食い込ませて切る）。URとLRは箔
  function yearNumeral(ctx, band, ri, x, y, w, h, hv) {
    if (band.formed == null) return;
    var t = String(band.formed); ctx.save(); rr(ctx, x, y, w, h); ctx.clip();
    var px = fit(ctx, t, '800 #px ' + SERIF, w - 10, 150, 40); ctx.font = '800 ' + px + 'px ' + SERIF; var right = (hv || 0) % 3 === 2; ctx.textAlign = right ? 'right' : 'left'; ctx.textBaseline = 'alphabetic';
    var by = y + h - 10, bx = right ? x + w - 5 : x + 5;
    if (ri >= 4) { var g = ctx.createLinearGradient(x, by - px, x + w, by); g.addColorStop(0, 'rgba(250,250,252,.5)'); g.addColorStop(.45, 'rgba(176,180,190,.34)'); g.addColorStop(.7, 'rgba(232,72,96,.46)'); g.addColorStop(1, 'rgba(250,250,252,.5)'); ctx.fillStyle = g }
    else ctx.fillStyle = ['rgba(190,184,188,.26)', 'rgba(200,204,212,.22)', 'rgba(112,142,224,.24)', 'rgba(232,72,96,.26)'][ri];
    ctx.fillText(t, bx, by);
    ctx.restore();
  }

  // 名前を窓の中に大きく組む（写真が無い時）。日本語だけの短い名前は縦書き
  function typoName(ctx, name, wx, wy, ww, wh, st, hasYear, hv) {
    var cjk = isCJK(name), chars = Array.from(name);
    ctx.save(); rr(ctx, wx, wy, ww, wh); ctx.clip();
    // 背に頭文字を線だけで大きく（奥行き）。刷りの色で薄く
    if (!hasYear) { ctx.save(); ctx.font = '800 250px ' + SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 1.4;
    ctx.strokeStyle = st.k === 'N' ? 'rgba(160,155,158,.14)' : st.k === 'R' ? 'rgba(200,204,212,.2)' : st.k === 'SR' ? 'rgba(120,150,230,.26)' : 'rgba(230,70,95,.3)';
    ctx.strokeText(chars[0].toUpperCase(), wx + ww * 0.5, wy + wh + 44); ctx.restore() }
    if (cjk && !/[A-Za-z]/.test(name) && chars.length <= 7) {
      var px = Math.min(70, Math.floor((wh - 16) / chars.length * 0.96));
      ctx.font = '800 ' + px + 'px ' + SERIF; ctx.fillStyle = st.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tot = chars.length * px, y0 = wy + (wh - tot) / 2 + px / 2;
      chars.forEach(function (c, i) { ctx.fillText(c, wx + ww * 0.58, y0 + i * px) });
      // 深紅の縦罫
      ctx.fillStyle = st.k === 'N' || st.k === 'R' ? 'rgba(180,185,195,.35)' : 'rgba(210,58,82,.8)'; ctx.fillRect(wx + ww * 0.58 + px * 0.62, wy + 14, 1.5, wh - 28);
    } else {
      // 横書き。空白・ハイフンで最大2行
      var lines = [name];
      if (name.length > 9) { var m = name.replace(/([\s\-・])/g, '$1\u0000').replace(/\u0000$/, '').split('\u0000'); var best = null; for (var i = 1; i < m.length; i++) { var a = m.slice(0, i).join('').trim(), b = m.slice(i).join('').trim(); var d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { a: a, b: b, d: d } } if (best) lines = [best.a, best.b] }
      var mw = ww - 18, px2 = 999;
      lines.forEach(function (l) { px2 = Math.min(px2, fit(ctx, l, '800 #px ' + SERIF, mw, lines.length > 1 ? 54 : 60, 11)) });
      var left = (hv || 0) % 3 === 1; ctx.font = '800 ' + px2 + 'px ' + SERIF; ctx.fillStyle = st.ink; ctx.textAlign = left ? 'left' : 'center'; ctx.textBaseline = 'middle';
      var lh = px2 * 1.12, y1 = wy + wh / 2 - (lines.length - 1) * lh / 2, tx = left ? wx + 12 : wx + ww / 2;
      lines.forEach(function (l, i) { ctx.fillText(l, tx, y1 + i * lh) });
      ctx.fillStyle = st.k === 'N' || st.k === 'R' ? 'rgba(180,185,195,.4)' : 'rgba(210,58,82,.85)'; ctx.fillRect(left ? wx + 12 : wx + ww / 2 - 22, y1 + (lines.length - 1) * lh / 2 + px2 * 0.72, left ? 56 : 44, 1.5);
    }
    ctx.restore();
  }

  // opts: { img, silhouette, T, lang, small }
  function draw(ctx, W, H, band, ri, no, opts) {
    opts = opts || {}; var st = STY[ri];
    ctx.save(); ctx.scale(W / W0, H / H0); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    if (opts.silhouette) {
      ctx.fillStyle = '#0b090a'; ctx.fillRect(0, 0, W0, H0);
      ctx.strokeStyle = '#2a2527'; ctx.lineWidth = 2; rr(ctx, 9, 9, W0 - 18, H0 - 18); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.02)'; for (var sx = 0; sx < W0; sx += 7) ctx.fillRect(sx, 0, 1, H0);
      ctx.fillStyle = '#332d30'; ctx.font = '800 76px ' + SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(no).padStart(3, '0'), W0 / 2, H0 / 2);
      ctx.fillStyle = '#2a2527'; ctx.fillRect(W0 / 2 - 24, H0 / 2 + 50, 48, 2);
      ctx.restore(); return;
    }
    frame(ctx, st, ri);
    // 上の帯: 刷り と 図鑑番号
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = st.acc; ctx.font = '800 ' + (opts.small ? 30 : 17) + 'px ' + SERIF; ctx.textAlign = 'left'; ctx.fillText(st.k, 26, opts.small ? 44 : 40);
    if (!opts.small) { ctx.font = '700 11px ' + SANS; ctx.textAlign = 'right'; ctx.fillStyle = st.k === 'N' ? '#8a8386' : '#c9ccd3'; ctx.fillText('No.' + String(no).padStart(3, '0'), W0 - 26, 39); }
    // 窓
    var hasImg0 = !!(opts.img && opts.img.complete && opts.img.naturalWidth);
    var wx = 22, wy = 50, ww = 256, wh = hasImg0 ? (opts.small ? 262 : 214) : (opts.small ? 330 : 252);
    ctx.fillStyle = hasImg0 ? '#080607' : (ri === 0 ? '#121011' : '#0a0809'); rr(ctx, wx, wy, ww, wh); ctx.fill();
    if (opts.img && opts.img.complete && opts.img.naturalWidth) {
      var im = opts.img, s = Math.max(ww / im.naturalWidth, wh / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.save(); rr(ctx, wx, wy, ww, wh); ctx.clip();
      ctx.filter = 'saturate(.7) contrast(1.05)'; ctx.drawImage(im, wx + (ww - dw) / 2, wy + (wh - dh) / 2, dw, dh); ctx.filter = 'none';
      var vg = ctx.createLinearGradient(0, wy + wh * 0.5, 0, wy + wh); vg.addColorStop(0, 'rgba(8,6,7,0)'); vg.addColorStop(1, 'rgba(8,6,7,.65)'); ctx.fillStyle = vg; ctx.fillRect(wx, wy, ww, wh);
      ctx.restore();
    } else {
      if (ri >= 3) { var wg = ctx.createLinearGradient(0, wy + wh, 0, wy); wg.addColorStop(0, 'rgba(150,18,40,' + (ri === 3 ? .3 : ri === 4 ? .42 : .6) + ')'); wg.addColorStop(1, 'rgba(150,18,40,0)'); ctx.fillStyle = wg; ctx.fillRect(wx, wy, ww, wh) }
      else if (ri === 2) { var wb = ctx.createLinearGradient(0, wy, 0, wy + wh); wb.addColorStop(0, 'rgba(50,80,170,.2)'); wb.addColorStop(1, 'rgba(50,80,170,0)'); ctx.fillStyle = wb; ctx.fillRect(wx, wy, ww, wh) }
      pattern(ctx, band, ri, wx, wy, ww, wh);
      if (ri === 5) { // LR: 窓に斜めの箔の帯と中心の光
        ctx.save(); rr(ctx, wx, wy, ww, wh); ctx.clip(); var lg = ctx.createRadialGradient(wx + ww / 2, wy + wh * .4, 10, wx + ww / 2, wy + wh * .4, ww * .8); lg.addColorStop(0, 'rgba(255,255,255,.16)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = lg; ctx.fillRect(wx, wy, ww, wh);
        for (var fb = 0; fb < 3; fb++) { var fx = wx + 40 + fb * 90; ctx.fillStyle = 'rgba(255,255,255,' + (.07 - fb * .015) + ')'; ctx.beginPath(); ctx.moveTo(fx, wy); ctx.lineTo(fx + 26, wy); ctx.lineTo(fx - 50, wy + wh); ctx.lineTo(fx - 76, wy + wh); ctx.closePath(); ctx.fill() } ctx.restore() }
      yearNumeral(ctx, band, ri, wx, wy, ww, wh, hash(band.id || band.name));
      typoName(ctx, band.name, wx, wy, ww, Math.round(wh * (band.formed != null ? 0.72 : 0.8)), st, band.formed != null, hash(band.id || band.name));
      if (ri >= 1) { ctx.strokeStyle = ri >= 4 ? 'rgba(255,255,255,.55)' : 'rgba(200,204,212,.35)'; ctx.lineWidth = .8; rr(ctx, wx + 5, wy + 5, ww - 10, wh - 10); ctx.stroke() }
      if (ri >= 4) { corners(ctx, wx + 5, wy + 5, ww - 10, wh - 10, 16, '#ffffff', 1.6) }
    }
    ctx.strokeStyle = st.k === 'N' ? '#3a3437' : 'rgba(200,204,212,.55)'; ctx.lineWidth = .8; rr(ctx, wx, wy, ww, wh); ctx.stroke();
    // 下: 写真ありは名前を窓の下に。写真なしは読み／英字を窓の下に
    var T = opts.T || {}, py = wy + wh + 30;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var hasImg = opts.img && opts.img.complete && opts.img.naturalWidth;
    var sub = band.reading || band.latin || '';
    if (hasImg) {
      var px = fit(ctx, band.name, '800 #px ' + SERIF, 244, 30, 12);
      ctx.font = '800 ' + px + 'px ' + SERIF; ctx.fillStyle = st.ink; ctx.fillText(band.name, W0 / 2, py);
      if (sub && !opts.small) { ctx.font = '500 11px ' + SANS; ctx.fillStyle = '#a9a3a6'; ctx.fillText(sub, W0 / 2, py + 19) }
    } else if (sub && !opts.small) {
      var px3 = fit(ctx, sub, '500 #px ' + SANS, 240, 14, 9);
      ctx.font = '500 ' + px3 + 'px ' + SANS; ctx.fillStyle = '#b4aeb1'; ctx.fillText(sub, W0 / 2, py - 2);
    }
    if (!opts.small) {
      // 情報
      var iy = H0 - 62; ctx.fillStyle = 'rgba(200,204,212,.28)'; ctx.fillRect(34, iy - 14, W0 - 68, .8);
      ctx.font = '700 12px ' + SANS; ctx.fillStyle = '#d6d1cf'; ctx.textAlign = 'left';
      if (hasImg || band.formed == null) {
        ctx.fillText((T.formed || 'Formed') + '  ' + (band.formed == null ? (T.unknown || '?') : band.formed), 36, iy + 6);
        if (band.status) { ctx.textAlign = 'right'; ctx.fillText((T.status || 'Status') + '  ' + (T['st_' + band.status] || band.status), W0 - 36, iy + 6) }
      } else if (band.status) {   // 結成年は窓の大きな数字で見せているので、行には活動状況だけ（確認中の組は行を出さない）
        ctx.textAlign = 'center'; ctx.fillText((T.status || 'Status') + '  ' + (T['st_' + band.status] || band.status), W0 / 2, iy + 6);
      }
      ctx.textAlign = 'center'; ctx.font = '700 8.5px ' + SANS; ctx.fillStyle = '#7f787b';
      var ft = 'VISUAL KEI GACHA  ·  FAN-MADE'; ctx.fillText(ft.split('').join(String.fromCharCode(8202)), W0 / 2, H0 - 24);
    }
    ctx.restore();
  }
  return { STY: STY, draw: draw, W0: W0, H0: H0, fit: fit, SERIF: SERIF, SANS: SANS };
})();
