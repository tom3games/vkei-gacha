// カードの描画（canvas）。画面・図鑑・結果画像で同じ関数を使う。オリジナルの枠と文字組みだけ。写真は自由ライセンスの物がある時だけ窓に入れる
var Card = (function () {
  var SERIF = '"Shippori Mincho B1","Hiragino Mincho ProN","Yu Mincho",serif';
  var SANS = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif';
  var W0 = 300, H0 = 420;
  // 刷りごとの色。色みは 黒・深紅・銀 と、SR の藍だけ
  var STY = [
    { k: 'N',   bg: '#0e0c0d', line: '#5b5559', ink: '#d9d4d2', acc: '#8a8386', glow: '#4b4548' },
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

  // 名前を窓の中に大きく組む（写真が無い時）。日本語だけの短い名前は縦書き
  function typoName(ctx, name, wx, wy, ww, wh, st) {
    var cjk = isCJK(name), chars = Array.from(name);
    ctx.save(); rr(ctx, wx, wy, ww, wh); ctx.clip();
    // 背に頭文字を線だけで大きく（奥行き）。刷りの色で薄く
    ctx.save(); ctx.font = '800 250px ' + SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineWidth = 1.4;
    ctx.strokeStyle = st.k === 'N' ? 'rgba(160,155,158,.14)' : st.k === 'R' ? 'rgba(200,204,212,.2)' : st.k === 'SR' ? 'rgba(120,150,230,.26)' : 'rgba(230,70,95,.3)';
    ctx.strokeText(chars[0].toUpperCase(), wx + ww * 0.5, wy + wh + 44); ctx.restore();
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
      if (name.length > 9) { var m = name.split(/(?<=[\s\-・])/); var best = null; for (var i = 1; i < m.length; i++) { var a = m.slice(0, i).join('').trim(), b = m.slice(i).join('').trim(); var d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { a: a, b: b, d: d } } if (best) lines = [best.a, best.b] }
      var mw = ww - 24, px2 = 999;
      lines.forEach(function (l) { px2 = Math.min(px2, fit(ctx, l, '800 #px ' + SERIF, mw, lines.length > 1 ? 54 : 60, 11)) });
      ctx.font = '800 ' + px2 + 'px ' + SERIF; ctx.fillStyle = st.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var lh = px2 * 1.12, y1 = wy + wh / 2 - (lines.length - 1) * lh / 2;
      lines.forEach(function (l, i) { ctx.fillText(l, wx + ww / 2, y1 + i * lh) });
      ctx.fillStyle = st.k === 'N' || st.k === 'R' ? 'rgba(180,185,195,.4)' : 'rgba(210,58,82,.85)'; ctx.fillRect(wx + ww / 2 - 22, wy + wh - 22, 44, 1.5);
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
    ctx.fillStyle = st.acc; ctx.font = '800 17px ' + SERIF; ctx.textAlign = 'left'; ctx.fillText(st.k, 26, 40);
    ctx.font = '700 11px ' + SANS; ctx.textAlign = 'right'; ctx.fillStyle = st.k === 'N' ? '#8a8386' : '#c9ccd3'; ctx.fillText('No.' + String(no).padStart(3, '0'), W0 - 26, 39);
    // 窓
    var hasImg0 = !!(opts.img && opts.img.complete && opts.img.naturalWidth);
    var wx = 22, wy = 50, ww = 256, wh = hasImg0 ? 182 : 232;
    ctx.fillStyle = '#080607'; rr(ctx, wx, wy, ww, wh); ctx.fill();
    if (opts.img && opts.img.complete && opts.img.naturalWidth) {
      var im = opts.img, s = Math.max(ww / im.naturalWidth, wh / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      ctx.save(); rr(ctx, wx, wy, ww, wh); ctx.clip();
      ctx.filter = 'saturate(.7) contrast(1.05)'; ctx.drawImage(im, wx + (ww - dw) / 2, wy + (wh - dh) / 2, dw, dh); ctx.filter = 'none';
      var vg = ctx.createLinearGradient(0, wy + wh * 0.5, 0, wy + wh); vg.addColorStop(0, 'rgba(8,6,7,0)'); vg.addColorStop(1, 'rgba(8,6,7,.65)'); ctx.fillStyle = vg; ctx.fillRect(wx, wy, ww, wh);
      ctx.restore();
    } else {
      typoName(ctx, band.name, wx, wy, ww, wh, st);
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
      ctx.fillText((T.formed || 'Formed') + '  ' + (band.formed == null ? (T.unknown || '?') : band.formed), 36, iy + 6);
      ctx.textAlign = 'right'; ctx.fillText((T.status || 'Status') + '  ' + (T['st_' + band.status] || band.status), W0 - 36, iy + 6);
      ctx.textAlign = 'center'; ctx.font = '700 8.5px ' + SANS; ctx.fillStyle = '#7f787b';
      var ft = 'VISUAL KEI GACHA  ·  FAN-MADE'; ctx.fillText(ft.split('').join(String.fromCharCode(8202)), W0 / 2, H0 - 24);
    }
    ctx.restore();
  }
  return { STY: STY, draw: draw, W0: W0, H0: H0, fit: fit, SERIF: SERIF, SANS: SANS };
})();
