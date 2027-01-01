/* ═══════════════════════════════════════════════════════════════
   《한계선 — 해를 가린 왕》 전투 엔진
   하데스식 룸 클리어 액션 · Canvas 2D · Web Audio
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 유틸 ─────────────────────────────────────────────── */
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const angDiff = (a, b) => { let d = (a - b + Math.PI) % TAU; if (d < 0) d += TAU; return d - Math.PI; };
  const easeOut = (t) => 1 - (1 - t) * (1 - t);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hexA(hex, a) {
    if (!hex || hex[0] !== '#') return hex || 'rgba(0,0,0,0)';
    const n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  const fmtTime = (s) => { const m = Math.floor(s / 60); const r = Math.floor(s % 60); return m + ':' + String(r).padStart(2, '0'); };

  const SERIF = "'Noto Serif KR','Noto Serif CJK KR','AppleMyungjo','Nanum Myeongjo','Batang',serif";
  const SANS = "'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Noto Sans CJK KR',sans-serif";

  const COLORS = {
    ivory: '#efe7d6', blood: '#c8483a', flame: '#e07a3a', frost: '#bcd9e0', thunder: '#a9cfe8',
    enemy: '#d6503e', gale: '#b3ad9a', heal: '#9eb98f', dust: '#3a342d'
  };

  /* ── 캔버스 & 레이아웃 ─────────────────────────────────── */
  const canvas = $('stage');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, DPR = 1, mobile = false, S = 1;
  const arena = { x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0, right: 0, bottom: 0 };

  const bgCanvas = document.createElement('canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let vignette = document.createElement('canvas');
  let stampShadow, stampBlot, stampCrack;
  const stampGlow = {};

  /* ── 이미지 ───────────────────────────────────────────── */
  const IMG = {};
  const whiteCache = {};
  let loaded = 0;
  const ART_BASE = './assets/art/';

  function resolveImgSrc(p) {
    return p.indexOf('v11:') === 0 ? ART_BASE + p.slice(4) : ASSET + p;
  }

  function loadImages() {
    return Promise.all(IMAGE_LIST.map((p) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { IMG[p] = im; loaded++; updateLoadMsg(); res(); };
      im.onerror = () => { loaded++; updateLoadMsg(); res(); };
      im.src = resolveImgSrc(p);
    })));
  }

  /* ── v1.1.0 수묵 아트 메타: hades-vfx.json의 셀 좌표·anchor·권장 크기 ── */
  const ART = {};
  let artMetaSource = 'none';

  function normalizeArtRef(sheet, ref) {
    if (!ref) return null;
    if (ref.lengthPx !== undefined) return { len: ref.lengthPx, w: ref.widthPx };
    if (ref.angleDeg !== undefined) return { radius: ref.radiusPx, half: ref.angleDeg * Math.PI / 360 };
    if (ref.radiusPx !== undefined) return { radius: ref.radiusPx };
    if (ref.len !== undefined || ref.radius !== undefined) return ref;
    return null;
  }
  function installArtMeta(json) {
    for (const sheet of Object.keys(json.sheets || {})) {
      const map = {};
      for (const f of (json.sheets[sheet].frames || [])) {
        map[f.id] = {
          sheet: sheet, id: f.id, x: f.x, y: f.y, w: f.w, h: f.h,
          ax: f.anchor ? f.anchor.x : 0.5, ay: f.anchor ? f.anchor.y : 0.5,
          rw: f.recommendedSize ? f.recommendedSize.width : f.w,
          rh: f.recommendedSize ? f.recommendedSize.height : f.h,
          ref: normalizeArtRef(sheet, f.reference)
        };
      }
      ART[sheet] = map;
    }
  }
  function installFallbackArt() {
    for (const sheet of Object.keys(ART_FRAMES_FALLBACK)) {
      const map = {};
      for (const id of Object.keys(ART_FRAMES_FALLBACK[sheet])) {
        const a = ART_FRAMES_FALLBACK[sheet][id];
        map[id] = { sheet: sheet, id: id, x: a[0], y: a[1], w: a[2], h: a[3], ax: a[4], ay: a[5], rw: a[6], rh: a[7], ref: a[8] || null };
      }
      ART[sheet] = map;
    }
  }
  function loadArtMeta() {
    installFallbackArt();
    artMetaSource = 'fallback';
    if (typeof fetch !== 'function') return Promise.resolve();
    return fetch('assets/art/hades-vfx.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.sheets) { installArtMeta(j); artMetaSource = 'json'; } })
      .catch(() => { /* 폴백 유지 */ });
  }
  function artFrame(sheet, id) {
    const s = ART[sheet];
    return s ? s[id] : null;
  }
  function artReady(sheet) {
    const key = HADES_ART[sheet];
    return !!(key && IMG[key] && ART[sheet]);
  }
  /* 셀을 anchor 기준으로 그린다. opt: rot, scale(권장 크기 배율), sx·sy(추가 배율), w·h(셀의 CSS 크기 직접 지정), alpha, flipX, flipY, light */
  function artDraw(c, sheet, id, x, y, opt) {
    opt = opt || {};
    const f = artFrame(sheet, id);
    if (!f) return false;
    const img = IMG[HADES_ART[sheet]];
    if (!img) return false;
    const k = (opt.scale !== undefined ? opt.scale : 1) * S;
    const dw = opt.w !== undefined ? opt.w : f.rw * k;
    const dh = opt.h !== undefined ? opt.h : f.rh * k;
    const sx = opt.sx !== undefined ? opt.sx : 1;
    const sy = opt.sy !== undefined ? opt.sy : 1;
    c.save();
    c.translate(x, y);
    if (opt.rot) c.rotate(opt.rot);
    if (sx !== 1 || sy !== 1) c.scale(sx, sy);
    if (opt.flipX || opt.flipY) c.scale(opt.flipX ? -1 : 1, opt.flipY ? -1 : 1);
    if (opt.light) c.globalCompositeOperation = 'lighter';
    const prevA = c.globalAlpha;
    if (opt.alpha !== undefined) c.globalAlpha = prevA * opt.alpha;
    c.drawImage(img, f.x, f.y, f.w, f.h, -f.ax * dw, -f.ay * dh, dw, dh);
    c.globalAlpha = prevA;
    c.restore();
    return true;
  }
  function artSlash(sheet, id, x, y, opt) {
    slashes.push(Object.assign({ kind: 'art', sheet: sheet, id: id, x: x, y: y, t: 0, dur: 0.24, rot: 0 }, opt || {}));
  }
  function updateLoadMsg() {
    const el = $('loadMsg');
    if (el) el.textContent = '그림을 불러오는 중 ' + loaded + ' / ' + IMAGE_LIST.length;
  }
  function getWhite(key) {
    if (whiteCache[key]) return whiteCache[key];
    const img = IMG[key];
    if (!img) return null;
    const cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const x = cv.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, cv.width, cv.height);
    whiteCache[key] = cv;
    return cv;
  }

  /* ── 도장(스탬프) 캐시 — 매 프레임 그라데이션 생성 금지 ── */
  function mkCanvas(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
  function radialStamp(size, r, g, b, stops) {
    const cv = mkCanvas(size, size);
    const x = cv.getContext('2d');
    const gr = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const st of stops) gr.addColorStop(st[0], 'rgba(' + r + ',' + g + ',' + b + ',' + st[1] + ')');
    x.fillStyle = gr; x.fillRect(0, 0, size, size);
    return cv;
  }
  function buildStamps() {
    stampShadow = radialStamp(128, 0, 0, 0, [[0, 0.62], [0.55, 0.4], [1, 0]]);
    stampGlow.ivory = radialStamp(160, 240, 232, 214, [[0, 0.85], [0.45, 0.35], [1, 0]]);
    stampGlow.red = radialStamp(160, 200, 68, 50, [[0, 0.85], [0.45, 0.4], [1, 0]]);
    stampGlow.flame = radialStamp(160, 224, 122, 58, [[0, 0.85], [0.45, 0.4], [1, 0]]);
    stampGlow.frost = radialStamp(160, 188, 217, 224, [[0, 0.8], [0.45, 0.35], [1, 0]]);
    stampGlow.thunder = radialStamp(160, 169, 207, 232, [[0, 0.8], [0.45, 0.35], [1, 0]]);

    // 먹 자국(잉크 블롯)
    const blot = mkCanvas(160, 160);
    const bx = blot.getContext('2d');
    for (let i = 0; i < 10; i++) {
      const a = rand(0, TAU), rr = rand(4, 36);
      const px = 80 + Math.cos(a) * rr, py = 80 + Math.sin(a) * rr, br = rand(16, 36);
      const g = bx.createRadialGradient(px, py, 0, px, py, br);
      g.addColorStop(0, 'rgba(14,12,11,0.9)');
      g.addColorStop(0.65, 'rgba(14,12,11,0.55)');
      g.addColorStop(1, 'rgba(14,12,11,0)');
      bx.fillStyle = g; bx.beginPath(); bx.arc(px, py, br, 0, TAU); bx.fill();
    }
    for (let i = 0; i < 12; i++) {
      const a = rand(0, TAU), rr = rand(46, 74);
      bx.fillStyle = 'rgba(14,12,11,' + rand(0.35, 0.75).toFixed(2) + ')';
      bx.beginPath(); bx.arc(80 + Math.cos(a) * rr, 80 + Math.sin(a) * rr, rand(1.2, 3.6), 0, TAU); bx.fill();
    }
    stampBlot = blot;

    // 대지 균열
    const crack = mkCanvas(256, 256);
    const cx = crack.getContext('2d');
    cx.translate(128, 128);
    cx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      let a = (i / 10) * TAU + rand(-0.22, 0.22);
      let r = 8;
      cx.beginPath(); cx.moveTo(0, 0); cx.lineWidth = rand(2, 4.4);
      cx.strokeStyle = 'rgba(8,7,6,' + rand(0.6, 0.9).toFixed(2) + ')';
      while (r < 120) {
        r += rand(10, 22); a += rand(-0.3, 0.3);
        cx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      cx.stroke();
    }
    stampCrack = crack;
  }

  function buildVignette() {
    vignette = mkCanvas(Math.round(W * DPR), Math.round(H * DPR));
    const v = vignette.getContext('2d');
    const cx = W * DPR / 2, cy = H * DPR * 0.52;
    const inner = Math.min(W, H) * DPR * 0.34;
    const outer = Math.hypot(W, H) * DPR * 0.62;
    const gr = v.createRadialGradient(cx, cy, inner, cx, cy, outer);
    gr.addColorStop(0, 'rgba(5,4,4,0)');
    gr.addColorStop(0.6, 'rgba(5,4,4,0.22)');
    gr.addColorStop(1, 'rgba(4,3,3,0.72)');
    v.fillStyle = gr; v.fillRect(0, 0, vignette.width, vignette.height);
  }

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    mobile = W < 720;
    DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    S = clamp(Math.min(W / 440, H / 800) * (mobile ? 0.95 : 1.04), 0.78, 1.12);
    const padX = mobile ? 10 : 70, top = mobile ? 66 : 78, bottom = mobile ? 196 : 46;
    arena.x = padX; arena.y = top; arena.w = W - padX * 2; arena.h = H - top - bottom;
    arena.cx = arena.x + arena.w / 2; arena.cy = arena.y + arena.h / 2;
    arena.right = arena.x + arena.w; arena.bottom = arena.y + arena.h;
    buildVignette();
    buildBg();
    if (P) {
      P.r = 13 * S; P.h = 96 * S;
      clampArena(P, P.r + 2);
      for (const e of enemies) {
        e.r = e.def.r * S; e.h = e.def.h * S;
        clampArena(e, e.r);
      }
    }
  }

  /* ── 방 배경 캐시 ─────────────────────────────────────── */
  let currentZone = 'marsh', currentTint = null;

  function buildBg() {
    const bw = Math.max(1, Math.round(W * DPR)), bh = Math.max(1, Math.round(H * DPR));
    if (bgCanvas.width !== bw || bgCanvas.height !== bh) { bgCanvas.width = bw; bgCanvas.height = bh; }
    const c = bgCtx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);
    const z = IMG['art/zones/' + currentZone + '.webp'];
    if (z) {
      const sc = Math.max(W / z.width, H / z.height);
      const dw = z.width * sc, dh = z.height * sc;
      c.drawImage(z, (W - dw) / 2, (H - dh) * 0.42, dw, dh);
    } else {
      c.fillStyle = '#171513'; c.fillRect(0, 0, W, H);
    }
    c.fillStyle = 'rgba(10,9,8,0.5)'; c.fillRect(0, 0, W, H);
    if (currentTint) { c.fillStyle = currentTint; c.fillRect(0, 0, W, H); }
    // 무대 바깥은 더 어둡게
    c.fillStyle = 'rgba(5,4,4,0.46)';
    c.fillRect(0, 0, W, arena.y);
    c.fillRect(0, arena.bottom, W, H - arena.bottom);
    c.fillRect(0, arena.y, arena.x, arena.h);
    c.fillRect(arena.right, arena.y, W - arena.right, arena.h);
    // 무대 안쪽 한지 빛
    c.fillStyle = 'rgba(235,228,213,0.04)';
    c.fillRect(arena.x, arena.y, arena.w, arena.h);
    // 수문 소품(수관 시트 2×2: 0 소나무 가지 · 1 단풍 가지 · 2 기와 처마 · 3 붉은 깃발)
    const can = IMG['art/zones/canopy.webp'];
    if (can) {
      const cell = can.width / 2;
      const dw = Math.min(W * 0.3, 560 * S);
      const top = arena.y - dw * 0.66;
      const drawCell = (idx, x, y, alpha) => {
        c.save(); c.globalAlpha = alpha;
        c.drawImage(can, (idx % 2) * cell, Math.floor(idx / 2) * cell, cell, cell, x, y, dw, dw);
        c.restore();
      };
      if (currentZone === 'marsh') drawCell(0, -dw * 0.12, top, 0.62);
      else if (currentZone === 'belfry') { drawCell(2, -dw * 0.14, top, 0.68); drawCell(3, W - dw * 0.86, top, 0.58); }
      else if (currentZone === 'heart') drawCell(1, W - dw * 0.86, top, 0.7);
      else if (currentZone === 'fort') drawCell(3, -dw * 0.14, top, 0.56);
      else if (currentZone === 'cloister') drawCell(0, W - dw * 0.88, top, 0.56);
      else if (currentZone === 'altar') { drawCell(2, -dw * 0.16, top, 0.6); drawCell(3, W - dw * 0.86, top, 0.5); }
    }
    drawArenaBorder(c);
    if (vignette && vignette.width) c.drawImage(vignette, 0, 0, W, H);
  }

  function drawArenaBorder(c) {
    const x = arena.x, y = arena.y, w = arena.w, h = arena.h;
    c.save();
    // 먹 테두리
    c.strokeStyle = 'rgba(8,7,6,0.9)'; c.lineWidth = 7;
    c.strokeRect(x, y, w, h);
    c.strokeStyle = 'rgba(235,228,213,0.34)'; c.lineWidth = 1.6;
    c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.strokeStyle = 'rgba(178,58,44,0.5)'; c.lineWidth = 1.4;
    c.strokeRect(x + 8, y + 8, w - 16, h - 16);
    // 모서리 인장
    const cs = 20;
    const corners = [[x, y], [x + w - cs, y], [x, y + h - cs], [x + w - cs, y + h - cs]];
    for (const [cx, cy] of corners) {
      c.fillStyle = 'rgba(178,58,44,0.92)';
      c.fillRect(cx, cy, cs, cs);
      c.strokeStyle = 'rgba(245,238,223,0.55)'; c.lineWidth = 1.2;
      c.strokeRect(cx + 3, cy + 3, cs - 6, cs - 6);
    }
    c.restore();
  }

  /* ── 입력 ─────────────────────────────────────────────── */
  const input = {
    keys: {}, mouseAttack: false, mouseSigil: false,
    touchAttack: false, touchDash: false, touchSigil: false,
    tapDash: false, tapSigil: false,
    joy: { active: false, id: -1, dx: 0, dy: 0, ox: 0, oy: 0 }
  };

  function moveVec() {
    let x = 0, y = 0;
    if (input.joy.active) { x += input.joy.dx; y += input.joy.dy; }
    const k = input.keys;
    if (k.KeyA || k.ArrowLeft) x -= 1;
    if (k.KeyD || k.ArrowRight) x += 1;
    if (k.KeyW || k.ArrowUp) y -= 1;
    if (k.KeyS || k.ArrowDown) y += 1;
    let m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; m = 1; }
    return { x, y, m };
  }
  const attackDown = () => !!(input.keys.KeyJ || input.mouseAttack || input.touchAttack);
  const dashDown = () => !!(input.keys.Space || input.keys.ShiftLeft || input.keys.ShiftRight || input.touchDash);
  const sigilDown = () => !!(input.keys.KeyK || input.keys.KeyQ || input.mouseSigil || input.touchSigil);

  let prevDash = false, prevSigil = false;

  function bindTouch() {
    const joyZone = $('joyZone'), joyBase = $('joyBase'), joyNub = $('joyNub');
    const limit = 42;
    function joyStart(e) {
      if (input.joy.active) return;
      const r = joyBase.getBoundingClientRect();
      input.joy.active = true; input.joy.id = e.pointerId;
      input.joy.ox = r.left + r.width / 2; input.joy.oy = r.top + r.height / 2;
      input.joy.dx = 0; input.joy.dy = 0;
      joyBase.classList.add('on');
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
      joyMove(e);
    }
    function joyMove(e) {
      if (!input.joy.active || e.pointerId !== input.joy.id) return;
      let dx = e.clientX - input.joy.ox, dy = e.clientY - input.joy.oy;
      const m = Math.hypot(dx, dy);
      if (m > limit) { dx = dx / m * limit; dy = dy / m * limit; }
      if (m < 7) { input.joy.dx = 0; input.joy.dy = 0; joyNub.style.transform = 'translate(0px,0px)'; return; }
      input.joy.dx = dx / limit; input.joy.dy = dy / limit;
      joyNub.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
    }
    function joyEnd(e) {
      if (e.pointerId !== input.joy.id) return;
      input.joy.active = false; input.joy.id = -1; input.joy.dx = 0; input.joy.dy = 0;
      joyNub.style.transform = 'translate(0px,0px)';
      joyBase.classList.remove('on');
    }
    joyZone.addEventListener('pointerdown', (e) => { Sound.unlock(); e.preventDefault(); joyStart(e); });
    joyZone.addEventListener('pointermove', (e) => { e.preventDefault(); joyMove(e); });
    joyZone.addEventListener('pointerup', joyEnd);
    joyZone.addEventListener('pointercancel', joyEnd);

    function bindBtn(el, onDown, onUp) {
      el.addEventListener('pointerdown', (e) => {
        Sound.unlock(); e.preventDefault();
        el.classList.add('down');
        try { el.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
        onDown();
      });
      const up = () => { el.classList.remove('down'); onUp(); };
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('lostpointercapture', up);
    }
    bindBtn($('btnAttack'), () => { input.touchAttack = true; }, () => { input.touchAttack = false; });
    bindBtn($('btnDash'), () => { input.touchDash = true; input.tapDash = true; }, () => { input.touchDash = false; });
    bindBtn($('btnSigil'), () => { input.touchSigil = true; input.tapSigil = true; }, () => { input.touchSigil = false; });
  }

  function bindKeys() {
    window.addEventListener('keydown', (e) => {
      Sound.unlock();
      if (e.repeat) {
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
        return;
      }
      input.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.tapDash = true;
      if (e.code === 'KeyK' || e.code === 'KeyQ') input.tapSigil = true;
      if (state === 'playing' && ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); return; }
      if (state === 'boon' && (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3')) {
        chooseBoon(parseInt(e.code.slice(5), 10) - 1);
      }
      if (state === 'title' && (e.code === 'Enter' || e.code === 'Space')) { Sound.sfx('click'); goSelect(); }
      if (state === 'select' && e.code === 'Enter') { Sound.sfx('click'); startRun(selectedHero); }
    });
    window.addEventListener('keyup', (e) => { input.keys[e.code] = false; });
    window.addEventListener('blur', () => { input.keys = {}; input.mouseAttack = false; input.mouseSigil = false; });

    canvas.addEventListener('pointerdown', (e) => {
      Sound.unlock();
      if (state !== 'playing') return;
      const r = canvas.getBoundingClientRect();
      if (roomPhase === 'cleared') {
        tapDoor(e.clientX - r.left, e.clientY - r.top);
        return;
      }
      if (e.pointerType === 'mouse') {
        if (e.button === 0) { input.mouseAttack = true; e.preventDefault(); }
        else if (e.button === 2) { input.mouseSigil = true; input.tapSigil = true; e.preventDefault(); }
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') {
        if (e.button === 0) input.mouseAttack = false;
        if (e.button === 2) input.mouseSigil = false;
      }
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ── 상태 ─────────────────────────────────────────────── */
  let state = 'loading'; // loading | title | select | playing | boon | paused | result
  let room = 1, roomPhase = 'combat'; // combat | cleared | transition | defeat | end
  let clock = 0, runTime = 0;
  let kills = 0, perfectDodges = 0, totalDamage = 0;
  let enemies = [], projectiles = [], zones = [], vfx = [], slashes = [], particles = [], texts = [], decals = [];
  let doors = [], clearSeal = null, doorDelay = 0, banner = null, sigilBanner = null;
  let boonOptions = [], boonDoor = null, boonOpenStamp = 0;
  let hitstop = 0, slowT = 0, slowScale = 0.2, shake = 0;
  let fadeA = 1, fadeTarget = 0, fadeCb = null;
  let flashScreen = 0, flashColor = '235,228,213';
  let eclipse = 0;
  let pendingSecondSigil = 0;
  let nextRoomAt = 0, nextRoomNum = 0;
  let pendingResult = null;
  let P = null, boss = null;
  let heroIdx = 0, selectedHero = 0;
  let toastTimer = 0;

  const HERO = () => HEROES[heroIdx];
  const has = (id) => !!(P && P.boons.has(id));

  /* ── HUD ──────────────────────────────────────────────── */
  const hudEl = { hud: $('hud'), room: $('hudRoomNow'), hpFill: $('hudHpFill'), hpText: $('hudHpText'), left: $('hudLeft'), bossBar: $('bossBar'), bossFill: $('bossFill'), pause: $('hudPause') };
  const hudCache = { hpPct: -1, hpTxt: '', left: -1, room: -1, sig: -1, boss: -1, ready: null };
  let sigilRing = null, sigilCirc = 2 * Math.PI * 45;

  function updateHud(force) {
    if (!P) return;
    const pct = clamp(P.hp / P.maxHp, 0, 1);
    const pctR = Math.round(pct * 200) / 200;
    if (force || pctR !== hudCache.hpPct) {
      hudCache.hpPct = pctR;
      hudEl.hpFill.style.transform = 'scaleX(' + pct + ')';
    }
    const hpTxt = Math.ceil(P.hp) + ' / ' + P.maxHp;
    if (force || hpTxt !== hudCache.hpTxt) { hudCache.hpTxt = hpTxt; hudEl.hpText.textContent = hpTxt; }
    if (force || room !== hudCache.room) { hudCache.room = room; hudEl.room.textContent = room; }
    const left = enemies.filter((e) => !e.dead && !(e.isBoss && e.state === 'die')).length;
    if (force || left !== hudCache.left) { hudCache.left = left; hudEl.left.textContent = left; }
    const sigRound = Math.round(P.sigil);
    if (force || sigRound !== hudCache.sig) {
      hudCache.sig = sigRound;
      if (sigilRing) sigilRing.style.strokeDashoffset = String(sigilCirc * (1 - clamp(P.sigil / TUNING.SIGIL_MAX, 0, 1)));
      const pcf = $('pcSigilFill'); if (pcf) pcf.style.width = clamp(P.sigil, 0, 100) + '%';
    }
    const ready = P.sigil >= TUNING.SIGIL_MAX;
    if (force || ready !== hudCache.ready) {
      hudCache.ready = ready;
      const bs = $('btnSigil'), pc = $('pcSigil');
      if (bs) bs.classList.toggle('ready', ready);
      if (pc) pc.classList.toggle('ready', ready);
    }
    if (boss && boss.phase) {
      const bp = Math.round(clamp(boss.hp / boss.maxHp, 0, 1) * 200) / 200;
      if (force || bp !== hudCache.boss) { hudCache.boss = bp; hudEl.bossFill.style.transform = 'scaleX(' + bp + ')'; }
    }
  }

  function showToast(text) {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1500);
  }

  /* ── 화면 전환 ────────────────────────────────────────── */
  function hideOverlays() {
    ['boon', 'pause', 'result'].forEach((id) => { $(id).hidden = true; });
  }

  function goTitle() {
    state = 'title';
    hideOverlays();
    $('title').hidden = false; $('select').hidden = true;
    hudEl.hud.hidden = true; hudEl.bossBar.hidden = true;
    $('touch').hidden = true; $('pcHints').hidden = true;
    Sound.stopAmbient(); Sound.stopVoice();
  }

  function goSelect() {
    state = 'select';
    hideOverlays();
    $('title').hidden = true; $('select').hidden = false;
    hudEl.hud.hidden = true; hudEl.bossBar.hidden = true;
    $('touch').hidden = true; $('pcHints').hidden = true;
    updateSelectUI();
  }

  function renderHeroCards() {
    const wrap = $('heroCards');
    wrap.innerHTML = '';
    HEROES.forEach((h, i) => {
      const btn = document.createElement('button');
      btn.className = 'hero'; btn.type = 'button'; btn.dataset.idx = String(i);
      btn.innerHTML =
        '<img src="' + ASSET + h.portrait + '" alt="' + h.name + '" draggable="false">' +
        '<span class="heroTag">' + (i + 1) + '</span>' +
        '<span class="heroTxt"><span class="heroName">' + h.name + '</span><span class="heroRole">' + h.role + '</span></span>';
      btn.addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); selectHero(i, true); });
      wrap.appendChild(btn);
    });
  }

  function selectHero(i, withVoice) {
    selectedHero = i;
    updateSelectUI();
    if (withVoice) {
      const h = HEROES[i];
      Sound.voice(h.voice, 0.8);
    }
  }

  function updateSelectUI() {
    const cards = document.querySelectorAll('#heroCards .hero');
    cards.forEach((c, i) => c.classList.toggle('on', i === selectedHero));
    const h = HEROES[selectedHero];
    $('selRole').textContent = h.role;
    $('selName').textContent = h.name;
    $('selLine').textContent = h.short + ' — ' + h.line;
    $('selSigil').textContent = '인장기 · ' + h.sigilName + ' — ' + h.sigilLine;
  }

  /* ── 런 시작 ──────────────────────────────────────────── */
  function makePlayer(hero) {
    return {
      hero, isPlayer: true,
      x: arena.cx, y: arena.y + arena.h * 0.74,
      r: 13 * S, h: 96 * S,
      hp: hero.hp, maxHp: hero.hp, speed: hero.speed,
      aim: -Math.PI / 2, face: 1,
      nextStep: 0, comboTimer: 0, comboRest: 0, attack: null,
      dash: null, dashCd: 0, invuln: 0, hitFlash: 0, flashIvory: 0, castT: 0,
      sigil: 0, critReady: false, moveBob: 0, moving: false,
      boons: new Set(), boonList: [],
      rangeMul: 1, atkSpeed: 1, pierce: false, undyingLeft: 1, iceArmorCd: 0,
      dashBuf: 0, sigilBuf: 0
    };
  }

  function startRun(idx) {
    heroIdx = idx;
    Sound.stopVoice();
    hideOverlays();
    $('title').hidden = true; $('select').hidden = true;
    hudEl.hud.hidden = false;
    $('touch').hidden = !mobile; $('pcHints').hidden = mobile;
    P = makePlayer(HEROES[idx]);
    kills = 0; perfectDodges = 0; totalDamage = 0; runTime = 0;
    boss = null; hudEl.bossBar.hidden = true;
    pendingResult = null; pendingSecondSigil = 0; nextRoomAt = 0;
    input.keys = {}; input.mouseAttack = false; input.mouseSigil = false;
    input.touchAttack = false; input.touchDash = false; input.touchSigil = false;
    input.tapDash = false; input.tapSigil = false;
    prevDash = false; prevSigil = false;
    state = 'playing';
    setGlyphs();
    Sound.startAmbient();
    fadeA = 1; fadeTarget = 0; fadeCb = null;
    enterRoom(1);
    updateHud(true);
  }

  function setGlyphs() {
    const h = HERO();
    const a = $('btnAtkGlyph'), s = $('btnSigilGlyph'), p = $('pcSigilGlyph');
    if (a) a.textContent = h.atkGlyph;
    if (s) s.textContent = h.sigilGlyph;
    if (p) p.textContent = h.sigilGlyph;
  }

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      $('pause').hidden = false;
    } else if (state === 'paused') {
      state = 'playing';
      $('pause').hidden = true;
    }
  }

  /* ── 방 ───────────────────────────────────────────────── */
  function enterRoom(n) {
    room = n; roomPhase = 'combat';
    enemies = []; projectiles = []; zones = []; vfx = []; slashes = []; particles = []; texts = []; decals = [];
    doors = []; clearSeal = null; sigilBanner = null; boss = null;
    hitstop = 0; slowT = 0; shake = 0; pendingSecondSigil = 0; nextRoomAt = 0; pendingResult = null;
    flashScreen = 0; eclipse = 0;
    const def = ROOMS[n - 1];
    currentZone = def.zone; currentTint = def.tint || null;
    hudEl.bossBar.hidden = !def.boss;
    buildBg();

    P.x = arena.cx; P.y = arena.y + arena.h * 0.74;
    P.attack = null; P.dash = null; P.dashCd = 0; P.invuln = 0.9; P.castT = 0;
    P.nextStep = 0; P.comboTimer = 0; P.comboRest = 0; P.critReady = false;
    P.undyingLeft = 1; P.iceArmorCd = 0; P.aim = -Math.PI / 2; P.face = 1;
    P.hitFlash = 0; P.flashIvory = 0; P.moving = false; P.dashBuf = 0; P.sigilBuf = 0;

    if (def.boss) {
      spawnBoss();
      banner = { t: 0, dur: 2.2, title: '해를 가린 왕', sub: '왕의 문턱을 넘었다', glyph: '王' };
    } else {
      const list = def.enemies;
      const cols = list.length <= 4 ? 2 : 3;
      const rows = Math.ceil(list.length / cols);
      const hpMul = 1 + (n - 1) * 0.07;
      list.forEach((it, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const gx = arena.x + arena.w * ((col + 0.5) / cols) + rand(-26, 26) * S;
        const gy = arena.y + arena.h * (0.10 + 0.40 * ((row + 0.5) / rows)) + rand(-12, 12) * S;
        enemies.push(makeEnemy(it.t, clamp(gx, arena.x + 54 * S, arena.right - 54 * S), clamp(gy, arena.y + 64 * S, arena.bottom - 130 * S), hpMul));
      });
      banner = { t: 0, dur: 1.8, title: n + '번 방', sub: def.name, glyph: '房' };
    }
    hudCache.boss = -1; hudCache.left = -1; hudCache.room = -1;
    updateHud(true);
  }

  function makeEnemy(type, x, y, hpMul) {
    const d = ENEMIES[type];
    const hp = Math.round(d.hp * (hpMul || 1));
    return {
      type, def: d, isBoss: false,
      x, y, r: d.r * S, h: d.h * S, hp, maxHp: hp,
      face: 1, state: 'approach', t: 0, dur: 0, cd: rand(0.85, 1.7), atk: null,
      kx: 0, ky: 0, flash: 0, slowT: 0, frozenT: 0, fragileT: 0,
      burnT: 0, burnTick: 0, bleedT: 0, bleedTick: 0, stun: 0,
      guardUp: !!d.guard, wallHit: false, dashDist: 0, strafeDir: Math.random() < 0.5 ? 1 : -1, dead: false
    };
  }

  function spawnBoss() {
    const d = BOSS;
    boss = {
      type: 'boss', def: d, isBoss: true,
      x: arena.cx, y: arena.y + arena.h * 0.34, r: d.r * S, h: d.h * S,
      hp: d.hp, maxHp: d.hp, face: 1,
      state: 'intro', t: 0, dur: 1.7, cd: 0, phase: 1, atk: null,
      flash: 0, stun: 0, slowT: 0, frozenT: 0, fragileT: 0, burnT: 0, burnTick: 0, bleedT: 0, bleedTick: 0,
      kx: 0, ky: 0, dead: false, wallHit: false, patternIdx: 0, staggerShown: false
    };
    enemies.push(boss);
    Sound.voice('boss_0.mp3', 0.85);
    Sound.sfx('bossRoar');
    shake = 9;
  }

  function onRoomCleared() {
    roomPhase = 'cleared';
    // v1.1.0: 인장은 상단 안전 구역에 0.9초만 찍히고, 문은 인장이 사라진 뒤(0.95초) 열려 이름표가 가려지지 않는다
    clearSeal = { t: 0, dur: 0.9 };
    doorDelay = 0.95;
    doors = [];
    slowT = Math.max(slowT, TUNING.SLOWMO_ROOMCLEAR_T);
    slowScale = TUNING.SLOWMO_ROOMCLEAR_SCALE;
    shake = Math.max(shake, 14);
    flashScreen = Math.max(flashScreen, 0.22); flashColor = '200,60,44';
    Sound.sfx('sealBreak');
    projectiles = projectiles.filter((p) => !p.enemy);
    zones = [];
    vfx.push({ seq: 'reward', x: arena.cx, y: arena.cy, t: 0, size: 264 * S });
  }

  function openDoors() {
    let picks = [];
    if (room >= 7) {
      picks = [{ kind: 'boss' }, { kind: 'heal' }];
    } else {
      const avail = Object.keys(THEMES).filter((k) => THEMES[k].boons && THEMES[k].boons.some((id) => !P.boons.has(id)));
      shuffle(avail);
      const lowHp = P.hp < P.maxHp * 0.5;
      const useHeal = avail.length < 2 || (lowHp ? Math.random() < 0.7 : Math.random() < 0.22);
      if (!avail.length) picks = [{ kind: 'heal' }, { kind: 'heal' }];
      else if (useHeal) picks = [{ kind: 'theme', theme: avail[0] }, { kind: 'heal' }];
      else picks = [{ kind: 'theme', theme: avail[0] }, { kind: 'theme', theme: avail[1] }];
    }
    doors = picks.map((p, i) => {
      const th = p.kind === 'theme' ? THEMES[p.theme] : (p.kind === 'heal' ? THEMES.heal : THEMES.boss);
      const top = i === 0;
      const dx = top ? arena.cx : arena.right - 44 * S;
      const dy = top ? arena.y + 70 * S : arena.cy;
      return {
        kind: p.kind, theme: p.theme, name: th.name, glyph: th.glyph, color: th.color,
        side: top ? 'top' : 'right', x: dx, y: dy, tx: dx, ty: dy, tr: 42 * S, age: 0, used: false,
        tapRect: top
          ? { x: arena.cx - 138 * S, y: arena.y - 12, w: 276 * S, h: 248 * S }
          : { x: arena.right - 215 * S, y: arena.cy - 86 * S, w: 225 * S, h: 172 * S }
      };
    });
    Sound.sfx('door');
  }

  function tapDoor(x, y) {
    if (roomPhase !== 'cleared') return;
    for (const d of doors) {
      if (d.age < 0.22) continue;
      const r = d.tapRect;
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { chooseDoor(d); return; }
    }
  }

  function chooseDoor(d) {
    if (roomPhase !== 'cleared' || d.used) return;
    d.used = true;
    if (d.kind === 'heal') {
      const amt = Math.round(P.maxHp * TUNING.HEAL_DOOR_PCT);
      healPlayer(amt, false);
      floatText(P.x, P.y - P.h * 0.65, '체력 +' + amt, '#cfe3c2', 24);
      vfx.push({ seq: 'reward', x: P.x, y: P.y, t: 0, size: 216 * S });
      Sound.sfx('heal');
      roomPhase = 'transition'; nextRoomAt = 0.48; nextRoomNum = room + 1;
    } else if (d.kind === 'boss') {
      roomPhase = 'transition'; nextRoomAt = 0.3; nextRoomNum = 8;
    } else {
      roomPhase = 'transition';
      openBoon(d);
    }
  }

  function transitionTo(n) {
    roomPhase = 'transition';
    fadeTo(() => { enterRoom(n); });
  }
  function fadeTo(cb) {
    fadeTarget = 1; fadeCb = cb;
  }

  function openBoon(door) {
    const theme = door.theme;
    const owned = P.boons;
    let pool = THEMES[theme].boons.filter((id) => !owned.has(id));
    if (pool.length < 3) {
      const others = BOONS.map((b) => b.id).filter((id) => !owned.has(id) && !pool.includes(id));
      shuffle(others);
      while (pool.length < 3 && others.length) pool.push(others.shift());
    }
    if (pool.length === 0) {
      const amt = Math.round(P.maxHp * 0.3);
      healPlayer(amt, false);
      Sound.sfx('heal');
      nextRoomAt = 0.35; nextRoomNum = room + 1;
      return;
    }
    shuffle(pool);
    boonOptions = pool.slice(0, 3);
    boonDoor = door;
    boonOpenStamp = performance.now();
    state = 'boon';
    renderBoonCards();
    $('boon').hidden = false;
    Sound.sfx('boon');
  }

  function renderBoonCards() {
    const th = THEMES[boonDoor.theme];
    const g = $('boonThemeGlyph');
    const hIcon = THEME_ICON[th.key] || null;
    g.textContent = hIcon ? '' : th.glyph;
    if (hIcon) { g.classList.add('artIcon'); g.setAttribute('data-icon', hIcon); g.style.background = ''; }
    else { g.classList.remove('artIcon'); g.removeAttribute('data-icon'); g.style.background = th.color; }
    $('boonTitle').textContent = th.name;
    const wrap = $('boonCards');
    wrap.innerHTML = '';
    boonOptions.forEach((id, i) => {
      const b = BOON_BY_ID[id];
      const t = THEMES[b.theme];
      const icon = THEME_ICON[t.key] || null;
      const btn = document.createElement('button');
      btn.className = 'boonCard'; btn.type = 'button';
      btn.style.setProperty('--tc', t.color);
      btn.style.animationDelay = (i * 0.06) + 's';
      btn.innerHTML =
        '<span class="bIndex">' + (i + 1) + '</span>' +
        '<span class="bSeal' + (icon ? ' artIcon' : '') + '"' + (icon ? ' data-icon="' + icon + '"' : ' style="background:' + t.color + '"') + '>' + (icon ? '' : b.glyph) + '</span>' +
        '<h4>' + b.name + '</h4><p>' + b.desc + '</p>' +
        '<span class="bTheme">' + t.name + '</span>';
      btn.addEventListener('click', () => {
        if (performance.now() - boonOpenStamp < 340) return; // 문 탭/클릭이 카드로 관통하지 않게
        Sound.unlock(); chooseBoon(i);
      });
      wrap.appendChild(btn);
    });
  }

  function chooseBoon(i) {
    if (state !== 'boon') return;
    const id = boonOptions[i];
    if (!id) return;
    applyBoon(id);
    $('boon').hidden = true;
    state = 'playing';
    Sound.sfx('boon');
    const b = BOON_BY_ID[id];
    showToast('은총 획득 · ' + b.name);
    floatText(P.x, P.y - P.h * 0.8, b.name, THEMES[b.theme].color, 24, '#141210', 1.2);
    vfx.push({ seq: 'reward', x: P.x, y: P.y, t: 0, size: 236 * S });
    roomPhase = 'transition';
    nextRoomAt = 0.3; nextRoomNum = room + 1;
  }

  function applyBoon(id) {
    if (!P || P.boons.has(id)) return;
    P.boons.add(id); P.boonList.push(id);
    if (id === 'galeBlade') { P.speed *= 1.2; P.atkSpeed *= 1.35; }
    if (id === 'longWind') { P.rangeMul *= 1.45; P.pierce = true; }
  }

  /* ── 결과 ─────────────────────────────────────────────── */
  function die() {
    if (pendingResult) return;
    roomPhase = 'defeat';
    pendingResult = { win: false, t: 1.15 };
    slowT = Math.max(slowT, 0.5); slowScale = 0.25;
    shake = Math.max(shake, 18);
    flashScreen = Math.max(flashScreen, 0.3); flashColor = '178,58,44';
    Sound.sfx('defeat'); Sound.stopAmbient(); Sound.stopVoice();
    spawnBurst(P.x, P.y - P.h * 0.4, 'ink', 24, 320 * S);
    addBlot(P.x, P.y, 64 * S, 0.55);
  }

  function endRun(win) {
    state = 'result';
    roomPhase = 'end';
    Sound.stopAmbient();
    if (win) { Sound.sfx('victory'); Sound.voice('ending_' + heroIdx + '.mp3', 0.85); }
    buildResult(win);
    $('result').hidden = false;
    hudEl.hud.hidden = true; hudEl.bossBar.hidden = true; $('touch').hidden = true; $('pcHints').hidden = true;
  }

  function buildResult(win) {
    const seal = $('resultSeal');
    if (win) {
      seal.textContent = '勝'; seal.classList.remove('lose');
      $('resultTitle').textContent = '해를 가린 왕을 쓰러뜨렸다';
      $('resultSub').textContent = HERO().name + ' — 여덟 방을 모두 넘었다';
    } else {
      seal.textContent = '敗'; seal.classList.add('lose');
      $('resultTitle').textContent = '쓰러졌다';
      $('resultSub').textContent = HERO().name + ' — ' + ROOMS[Math.max(0, Math.min(7, room - 1))].name + '에서 멈췄다';
    }
    const stats = [
      ['도달 방', room + ' / 8'],
      ['클리어 시간', fmtTime(runTime)],
      ['완벽 회피', perfectDodges + '회'],
      ['처치', kills + '명']
    ];
    $('resultStats').innerHTML = stats.map((s) => '<div class="stat"><span>' + s[0] + '</span><b>' + s[1] + '</b></div>').join('');
    $('resultBoons').innerHTML = P.boonList.length
      ? P.boonList.map((id) => {
          const b = BOON_BY_ID[id], t = THEMES[b.theme];
          const ic = THEME_ICON[t.key] || null;
          return '<span class="boonChip" style="--tc:' + t.color + '"><i' + (ic ? ' class="artIcon" data-icon="' + ic + '"' : '') + '>' + (ic ? '' : b.glyph) + '</i>' + b.name + '</span>';
        }).join('')
      : '<span class="noBoon">고른 은총 없음</span>';
  }

  /* ── 시그널/인장 게이지 ───────────────────────────────── */
  function gainSigil(n) {
    if (!P) return;
    const mult = has('doubleSeal') ? 1.3 : 1;
    const before = P.sigil;
    P.sigil = Math.min(TUNING.SIGIL_MAX, P.sigil + n * mult);
    if (before < TUNING.SIGIL_MAX && P.sigil >= TUNING.SIGIL_MAX) Sound.sfx('ready');
  }

  function healPlayer(amt, silent) {
    if (!P) return;
    const before = P.hp;
    P.hp = Math.min(P.maxHp, P.hp + amt);
    if (!silent && P.hp > before) floatText(P.x, P.y - P.h * 0.7, '+' + Math.round(P.hp - before), '#cfe3c2', 18);
  }

  /* ── 기하 판정 ────────────────────────────────────────── */
  function inShape(px, py, tg, pad) {
    if (tg.shape === 'circle') return dist(px, py, tg.x, tg.y) <= tg.r + pad;
    if (tg.shape === 'sector') {
      const dx = px - tg.x, dy = py - tg.y, dd = Math.hypot(dx, dy);
      if (dd > tg.radius + pad) return false;
      if (dd < pad + 10) return true;
      return Math.abs(angDiff(Math.atan2(dy, dx), tg.angle)) <= tg.halfArc + Math.atan2(pad, Math.max(1, dd));
    }
    if (tg.shape === 'line') {
      const dx = px - tg.x, dy = py - tg.y;
      const ca = Math.cos(-tg.angle), sa = Math.sin(-tg.angle);
      const lx = dx * ca - dy * sa, ly = dx * sa + dy * ca;
      const lo = tg.centered ? -tg.len / 2 : 0, hi = tg.centered ? tg.len / 2 : tg.len;
      return lx >= lo - pad && lx <= hi + pad && Math.abs(ly) <= tg.w / 2 + pad;
    }
    return false;
  }
  function sectorHit(px, py, x, y, ang, halfArc, radius, pad) {
    return inShape(px, py, { shape: 'sector', x, y, angle: ang, halfArc, radius }, pad || 0);
  }
  function lineHit(px, py, x, y, ang, len, w, centered, pad) {
    return inShape(px, py, { shape: 'line', x, y, angle: ang, len, w, centered: !!centered }, pad || 0);
  }

  function clampArena(e, pad) {
    let hit = false;
    if (e.x < arena.x + pad) { e.x = arena.x + pad; hit = true; }
    if (e.x > arena.right - pad) { e.x = arena.right - pad; hit = true; }
    if (e.y < arena.y + pad) { e.y = arena.y + pad; hit = true; }
    if (e.y > arena.bottom - pad) { e.y = arena.bottom - pad; hit = true; }
    return hit;
  }

  function nearestEnemy(x, y, maxD) {
    let best = null, bd = maxD || 1e9;
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.isBoss && (e.state === 'intro' || e.state === 'roar' || e.state === 'die')) continue;
      const dd = dist(x, y, e.x, e.y);
      if (dd < bd) { bd = dd; best = e; }
    }
    return best;
  }

  function checkThreat() {
    for (const e of enemies) {
      if (e.dead || !e.atk) continue;
      if (e.state === 'windup') {
        const rem = e.dur - e.t;
        if (rem <= 0.24 && rem >= 0) {
          for (const tg of e.atk.tg || []) if (inShape(P.x, P.y, tg, 26 * S + P.r)) return true;
        }
      } else if (e.state === 'attack' && e.atk.kind === 'dash') {
        if (dist(P.x, P.y, e.x, e.y) < 96 * S) return true;
      }
    }
    for (const p of projectiles) {
      if (!p.enemy) continue;
      const dx = P.x - p.x, dy = P.y - p.y, dd = Math.hypot(dx, dy) || 1;
      if (dd < 130 * S + P.r) {
        const sp = Math.hypot(p.vx, p.vy) || 1;
        const dot = (dx * p.vx + dy * p.vy) / sp / dd;
        if (dot > 0.35 && dd / sp < 0.27) return true;
      }
    }
    return false;
  }

  /* ── 플레이어 ─────────────────────────────────────────── */
  function startSwing(mv) {
    const hero = P.hero;
    let step = P.nextStep;
    if (step >= hero.combo.length) step = 0;
    const def = hero.combo[step];
    let ang;
    const tgt = nearestEnemy(P.x, P.y, 280 * S);
    if (tgt) ang = Math.atan2(tgt.y - P.y, tgt.x - P.x);
    else if (mv.m > 0.15) ang = Math.atan2(mv.y, mv.x);
    else ang = P.aim;
    P.aim = ang; P.face = Math.cos(ang) >= 0 ? 1 : -1;
    const dur = def.dur / P.atkSpeed;
    const wind = Math.min(dur * 0.55, def.wind / P.atkSpeed);
    P.attack = { step, def, t: 0, dur, wind, hit: false, angle: ang };
    const lunge = (def.step || 0) * S * (1 + (P.rangeMul - 1) * 0.3);
    P.x += Math.cos(ang) * lunge; P.y += Math.sin(ang) * lunge;
    clampArena(P, P.r + 2);
    P.comboTimer = 0; P.comboRest = 0;
    Sound.sfx(def.heavy ? 'swingHeavy' : 'swing');
  }

  function finishSwing(a) {
    const hero = P.hero;
    P.attack = null;
    if (a.step >= hero.combo.length - 1) {
      P.nextStep = 0; P.comboTimer = 0; P.comboRest = 0.11;
    } else {
      P.nextStep = a.step + 1; P.comboTimer = 0.62; P.comboRest = 0.02;
    }
  }

  function resolvePlayerHit(a) {
    const def = a.def, hero = P.hero;
    const range = def.range * S * P.rangeMul;
    const crit = P.critReady;
    let mul = crit ? 2 : 1;
    if (has('bloodEdge') && P.hp <= P.maxHp * 0.5) mul *= 1.6;
    const hits = [];
    let slamX = 0, slamY = 0, slamR = 0;
    if (def.slam) {
      slamX = clamp(P.x + Math.cos(a.angle) * def.slam.offset * S, arena.x + 12, arena.right - 12);
      slamY = clamp(P.y + Math.sin(a.angle) * def.slam.offset * S, arena.y + 12, arena.bottom - 12);
      slamR = def.slam.radius * S * P.rangeMul;
      for (const e of enemies) {
        if (e.dead) continue;
        if (dist(slamX, slamY, e.x, e.y) < slamR + e.r * 0.6) hits.push(e);
      }
    } else {
      for (const e of enemies) {
        if (e.dead) continue;
        const dx = e.x - P.x, dy = e.y - P.y, dd = Math.hypot(dx, dy);
        if (dd - e.r > range) continue;
        const ad = Math.abs(angDiff(Math.atan2(dy, dx), a.angle));
        if (ad <= def.arc || dd < 34 * S + e.r) hits.push(e);
      }
    }
    if (crit) P.critReady = false;

    let anyHit = false;
    let consumed = false;
    for (const e of hits) {
      if (e.dead) continue;
      const ang = Math.atan2(e.y - P.y, e.x - P.x);
      const dmg = (def.slam ? def.slam.dmg : def.dmg) * mul;
      const knock = (def.slam ? def.slam.knock : (def.knock || 60)) * (def.heavy ? 1 : 0.65) * (crit ? 1.3 : 1);
      const dealt = damageEnemy(e, dmg, { angle: ang, knock, heavy: !!def.heavy, crit, guardBreak: !!def.heavy });
      if (dealt > 0) {
        anyHit = true; consumed = true;
        if (has('blazingEdge')) { e.burnT = Math.max(e.burnT, 2.5); e.burnTick = Math.min(e.burnTick || 0.5, 0.3); }
        if (def.bleed) { e.bleedT = Math.max(e.bleedT, 2.5); e.bleedTick = Math.min(e.bleedTick || 0.4, 0.3); }
        if (has('glacialStrike') && def.heavy) { e.slowT = Math.max(e.slowT, 1.2); e.fragileT = Math.max(e.fragileT, 1.2); }
        if (has('bloodEdge') && P.hp <= P.maxHp * 0.5) healPlayer(dealt * 0.3, true);
        if (def.slam && def.slam.stun && !e.isBoss && !e.dead) { e.stun = Math.max(e.stun || 0, def.slam.stun); e.state = 'stun'; e.guardUp = false; }
      } else {
        consumed = true; // 막혔어도 타격은 들어감
      }
    }
    gainSigil(def.heavy ? 9 : 5);

    // ── 타격 연출 (v1.1.0 수묵 시트: hades-slashes 16프레임)
    const col = hero.color;
    const hid = hero.id, step = a.step;
    const fx = P.x + Math.cos(a.angle) * range * 0.46;
    const fy = P.y + Math.sin(a.angle) * range * 0.46;
    if (def.slam) {
      artSlash('slashes', 'ureuk-wave', slamX, slamY, { scale: clamp(slamR / (118 * S), 0.9, 1.5), dur: 0.36, grow: 0.22, fade: 2.4 });
      artSlash('slashes', 'ureuk-smash', slamX, slamY, { scale: clamp(slamR / (112 * S), 0.85, 1.4), dur: 0.32, fade: 2.2 });
      artSlash('slashes', 'fissure', slamX, slamY, { scale: clamp(slamR / (150 * S), 0.9, 1.6), dur: 0.62, rot: rand(0, TAU), fade: 1.2, alpha: 0.85 });
      slashes.push({ kind: 'ring', x: slamX, y: slamY, r: slamR, t: 0, dur: 0.34, color: 'ivory', width: 8, heavy: true });
      addCrack(slamX, slamY, slamR);
      Sound.sfx('slam'); shake = Math.max(shake, 9);
    } else if (hid === 'seoyeon') {
        const id = step === 0 ? 'seoyeon-1' : step === 1 ? 'seoyeon-2' : 'seoyeon-3';
      artSlash('slashes', id, P.x + Math.cos(a.angle) * 10 * S, P.y - 16 * S + Math.sin(a.angle) * 4 * S, {
        rot: a.angle + (step === 1 ? -0.22 : step === 2 ? 0 : 0.12), scale: (step === 2 ? 1.04 : 0.98) * (P.rangeMul > 1 ? 1.08 : 1),
        dur: def.heavy ? 0.34 : 0.2, flipY: Math.cos(a.angle) < 0, grow: 0.1
      });
      if (step === 2) artSlash('slashes', 'shards', fx, fy, { scale: 0.9, dur: 0.36, rot: rand(0, TAU), alpha: 0.9, grow: 0.5 });
    } else if (hid === 'uryuk') {
      artSlash('slashes', 'ureuk-smash', fx, fy, { scale: step === 0 ? 0.92 : 1.15, dur: def.heavy ? 0.34 : 0.26, rot: a.angle, grow: 0.12 });
      if (def.heavy) artSlash('slashes', 'fissure', fx, fy, { scale: 0.9, dur: 0.5, rot: rand(0, TAU), alpha: 0.8, fade: 1.4 });
    } else if (hid === 'deulbul') {
      artSlash('slashes', 'deulbul-burst', fx, fy - 6 * S, { scale: def.heavy ? 1.15 : 0.78, dur: def.heavy ? 0.34 : 0.24, rot: a.angle + 0.25, grow: 0.25, alpha: 0.95 });
    } else if (hid === 'saya') {
      artSlash('slashes', 'saya-cross', fx, fy - 10 * S, { scale: def.heavy ? 1.35 : 1.02, dur: def.heavy ? 0.28 : 0.16, rot: a.angle + (step % 2 ? -0.35 : 0.35) + (step === 3 ? 0.6 : 0), grow: 0.14 });
      if (def.heavy) artSlash('slashes', 'splash', fx, fy, { scale: 1.0, dur: 0.34, rot: a.angle + 1.1, alpha: 0.9, grow: 0.3 });
    } else {
      slashes.push({ kind: 'arc', x: P.x, y: P.y, angle: a.angle, arc: def.arc || 1.2, radius: range * 0.96, t: 0, dur: def.heavy ? 0.3 : 0.17, color: col, width: def.heavy ? 17 : 8, heavy: !!def.heavy, crit });
    }
    if (anyHit) {
      const heavy = !!def.heavy;
      const hx = P.x + Math.cos(a.angle) * range * 0.62, hy = P.y + Math.sin(a.angle) * range * 0.62;
      artSlash('slashes', 'strike', hx, hy - 8 * S, { scale: (heavy ? 1.5 : 1.0) * (crit ? 1.25 : 1), dur: heavy ? 0.22 : 0.16, rot: rand(0, TAU), fade: 2.6 });
      if (heavy) artSlash('slashes', 'shards', hx, hy - 4 * S, { scale: 0.85, dur: 0.38, rot: rand(0, TAU), grow: 0.7, fade: 1.3, alpha: 0.9 });
      hitstop = Math.max(hitstop, heavy ? TUNING.HITSTOP_HEAVY : TUNING.HITSTOP_LIGHT);
      shake = Math.max(shake, heavy ? 10 : 1.2);
      Sound.sfx(heavy ? 'heavy' : 'hit');
      addBlot(P.x + Math.cos(a.angle) * range * 0.55, P.y + Math.sin(a.angle) * range * 0.55, (heavy ? 44 : 24) * S, heavy ? 0.4 : 0.22);
      if (crit) { floatText(P.x, P.y - P.h * 0.95, '필중', '#f3c9b8', 20, '#b23a2c'); }
    }

    // ── 파동/화염/폭발
    if (def.wave) {
      spawnWave(a.angle, def.wave, mul, crit, has('longWind') ? 1.5 : 1);
    }
    if (def.fire) {
      const f = def.fire;
      for (let i = 0; i < f.count; i++) {
        const ang = a.angle + (i - (f.count - 1) / 2) * f.spread;
        projectiles.push({
          enemy: false, x: P.x, y: P.y - 14 * S, vx: Math.cos(ang) * f.speed * S, vy: Math.sin(ang) * f.speed * S,
          r: f.radius * S, dmg: f.dmg * mul, life: f.life, kind: 'goblin', pierce: false,
          hitSet: new Set(), angle: ang, t: 0, crit
        });
      }
      Sound.sfx('shot');
    }
    if (def.burst) {
      const bx = clamp(P.x + Math.cos(a.angle) * def.burst.offset * S, arena.x + 12, arena.right - 12);
      const by = clamp(P.y + Math.sin(a.angle) * def.burst.offset * S, arena.y + 12, arena.bottom - 12);
      explosion(bx, by, def.burst.radius * S * P.rangeMul, def.burst.dmg * mul, { burn: has('blazingEdge'), color: 'flame', knock: 150 });
    }
    if (has('longWind') && def.heavy && !def.wave) {
      spawnWave(a.angle, { dmg: 14, speed: 600, range: 480, width: 50 }, mul, crit, 1);
    }
    if (has('emberBurst') && def.heavy && anyHit) {
      const bx = clamp(P.x + Math.cos(a.angle) * range * 0.62, arena.x + 14, arena.right - 14);
      const by = clamp(P.y + Math.sin(a.angle) * range * 0.62, arena.y + 14, arena.bottom - 14);
      explosion(bx, by, 86 * S, 18 * mul, { burn: true, color: 'flame', knock: 150 });
    }
    if (has('chainLightning') && def.heavy && anyHit) {
      const src = hits.find((e) => !e.dead) || hits[0];
      if (src) {
        const targets = enemies.filter((e) => !e.dead && e !== src)
          .sort((m, n) => dist(src.x, src.y, m.x, m.y) - dist(src.x, src.y, n.x, n.y)).slice(0, 3);
        let prev = src;
        for (const t of targets) {
          lightningFX(prev.x, prev.y, t.x, t.y, false);
          damageEnemy(t, 16 * mul, { angle: Math.atan2(t.y - prev.y, t.x - prev.x), knock: 40, silentDot: true });
          prev = t;
        }
        if (targets.length) { Sound.sfx('zap'); shake = Math.max(shake, 6); }
      }
    }
  }

  function spawnWave(angle, w, mul, crit, dmgMul) {
    projectiles.push({
      enemy: false, x: P.x, y: P.y - 12 * S,
      vx: Math.cos(angle) * w.speed * S, vy: Math.sin(angle) * w.speed * S,
      r: Math.max(20 * S, w.width * 0.36 * S), w: w.width * S,
      dmg: w.dmg * mul * (dmgMul || 1), life: (w.range || 500) / w.speed,
      kind: 'wave', pierce: true, hitSet: new Set(), angle, t: 0, crit: !!crit
    });
  }

  function startDash(mv) {
    let ax, ay;
    if (mv.m > 0.15) { ax = mv.x / mv.m; ay = mv.y / mv.m; }
    else { ax = Math.cos(P.aim); ay = Math.sin(P.aim); }
    P.dash = { t: 0, dur: TUNING.DASH_DUR, dx: ax, dy: ay, perfect: false, hit: new Set() };
    P.dashCd = TUNING.DASH_CD;
    P.aim = Math.atan2(ay, ax); P.face = ax >= 0 ? 1 : -1;
    P.attack = null; P.comboTimer = 0; P.nextStep = 0;
    Sound.sfx('dash');
    spawnBurst(P.x, P.y - P.h * 0.35, 'ink', 4, 70 * S, ax, ay);
    if (has('flameTrail')) zones.push({ kind: 'flame', x: P.x, y: P.y, r: 96 * S, t: 0, delay: 0.6, dmg: 26 });
    if (checkThreat()) triggerPerfect();
  }

  function updateDash(dt) {
    const d = P.dash;
    d.t += dt;
    const spd = (TUNING.DASH_DIST * S) / d.dur;
    P.x += d.dx * spd * dt; P.y += d.dy * spd * dt;
    clampArena(P, P.r + 2);
    for (const e of enemies) {
      if (e.dead || d.hit.has(e)) continue;
      if (dist(P.x, P.y, e.x, e.y) < e.r + P.r + 22 * S) {
        d.hit.add(e);
        const crit = P.critReady;
        if (crit) P.critReady = false;
        let dmg = 12 + (has('stormDash') ? 6 : 0);
        if (crit) dmg *= 2;
        if (has('bloodEdge') && P.hp <= P.maxHp * 0.5) dmg *= 1.6;
        const dealt = damageEnemy(e, dmg, { angle: Math.atan2(d.dy, d.dx), knock: 100, crit, guardBreak: has('stormDash') });
        if (has('stormDash')) {
          lightningFX(P.x, P.y, e.x, e.y, false);
          if (!e.isBoss && dealt > 0) { e.stun = Math.max(e.stun || 0, 0.9); e.state = 'stun'; e.guardUp = false; }
          else if (e.isBoss && dealt > 0) e.slowT = Math.max(e.slowT, 0.9);
        }
        gainSigil(4);
        if (dealt > 0) { Sound.sfx('hit'); hitstop = Math.max(hitstop, 0.02); }
      }
    }
    if (!d.perfect && d.t < 0.15 && checkThreat()) triggerPerfect();
    if (d.t >= d.dur) {
      P.dash = null;
      if (has('flameTrail')) zones.push({ kind: 'flame', x: P.x, y: P.y, r: 96 * S, t: 0, delay: 0.6, dmg: 26 });
    }
  }

  function triggerPerfect() {
    if (!P.dash || P.dash.perfect) return;
    P.dash.perfect = true;
    perfectDodges++;
    P.critReady = true;
    slowT = Math.max(slowT, TUNING.PERFECT_SLOW_T);
    slowScale = TUNING.PERFECT_SLOW_SCALE;
    hitstop = Math.max(hitstop, TUNING.PERFECT_HITSTOP);
    P.dashCd = Math.max(0, P.dashCd - TUNING.DASH_CD * 0.5);
    gainSigil(10);
    const ang = Math.atan2(P.dash.dy, P.dash.dx);
    vfx.push({ seq: 'justDash', x: P.x, y: P.y, angle: ang, t: 0, size: 196 * S });
    slashes.push({ kind: 'ring', x: P.x, y: P.y, r: 62 * S, t: 0, dur: 0.3, color: 'ivory', width: 5 });
    floatText(P.x, P.y - P.h * 0.82, '완벽 회피!', '#f5eedf', 27, '#b23a2c', 1.05);
    P.flashIvory = 0.22;
    flashScreen = Math.max(flashScreen, 0.10); flashColor = '235,228,213';
    Sound.sfx('perfect');
    if (has('frostCounter')) {
      const r = 168 * S;
      freezeNearby(P.x, P.y, r, 1.5, true);
      slashes.push({ kind: 'ring', x: P.x, y: P.y, r, t: 0, dur: 0.4, color: 'frost', width: 9 });
      Sound.sfx('freeze');
    }
  }

  function freezeNearby(x, y, r, dur, hard) {
    for (const e of enemies) {
      if (e.dead) continue;
      if (dist(x, y, e.x, e.y) < r + e.r) {
        if (e.isBoss) { e.slowT = Math.max(e.slowT, dur); e.fragileT = Math.max(e.fragileT, dur); }
        else {
          e.slowT = Math.max(e.slowT, dur); e.frozenT = Math.max(e.frozenT || 0, dur);
          if (hard) { e.stun = Math.max(e.stun || 0, dur); e.state = 'stun'; e.guardUp = false; }
        }
        spawnBurst(e.x, e.y - e.h * 0.4, 'frost', 5, 110 * S);
      }
    }
  }

  function castSigil() {
    if (!P || P.sigil < TUNING.SIGIL_MAX || P.dash || P.castT > 0) return;
    P.sigil -= TUNING.SIGIL_MAX;
    P.castT = 0.3; P.invuln = Math.max(P.invuln, 0.44);
    P.attack = null; P.comboTimer = 0; P.nextStep = 0;
    slowT = Math.max(slowT, 0.24); slowScale = 0.3;
    Sound.sfx('sigil'); shake = Math.max(shake, 13);
    const sg = P.hero.sigil;
    sigilBanner = { t: 0, dur: 1.15, name: sg.name, glyph: sg.glyph, color: P.hero.color };
    vfx.push({ seq: 'reward', x: P.x, y: P.y, t: 0, size: 264 * S });
    addBlot(P.x, P.y, 80 * S, 0.35);
    executeSigil(false);
    if (has('doubleSeal')) pendingSecondSigil = 0.52;
  }

  function executeSigil(isSecond) {
    const sg = P.hero.sigil;
    const kind = sg.kind, ang = P.aim;
    const bmul = (has('bloodEdge') && P.hp <= P.maxHp * 0.5) ? 1.6 : 1;
    if (isSecond) {
      vfx.push({ seq: 'reward', x: P.x, y: P.y, t: 0, size: 236 * S });
      Sound.sfx('sigil'); shake = Math.max(shake, 9);
    }
    if (kind === 'slash') {
      const range = sg.range * S, arc = sg.arc;
      for (const e of enemies) {
        if (e.dead) continue;
        const dd = dist(P.x, P.y, e.x, e.y);
        const ad = Math.abs(angDiff(Math.atan2(e.y - P.y, e.x - P.x), ang));
        if (dd - e.r <= range && (ad <= arc || dd < 54 * S)) {
          damageEnemy(e, sg.dmg * bmul, { angle: ang, knock: sg.knock, heavy: true, guardBreak: true });
        }
      }
      artSlash('slashes', 'seoyeon-seal', P.x + Math.cos(ang) * 34 * S, P.y - 20 * S + Math.sin(ang) * 10 * S, { rot: ang, scale: clamp(range / (300 * S), 1.0, 1.7), dur: 0.54, fade: 1.5, grow: 0.16 });
      artSlash('slashes', 'seoyeon-wave', P.x + Math.cos(ang) * range * 0.42, P.y - 14 * S + Math.sin(ang) * range * 0.42, { rot: ang, scale: clamp(range * 1.9 / (234 * S), 1.0, 1.9), dur: 0.42, fade: 1.8, grow: 0.35 });
      artSlash('slashes', 'strike', P.x + Math.cos(ang) * range * 0.72, P.y - 10 * S + Math.sin(ang) * range * 0.72, { scale: 2.2, rot: ang, dur: 0.3, fade: 2.4 });
      addCrack(P.x + Math.cos(ang) * range * 0.5, P.y + Math.sin(ang) * range * 0.5, 70 * S);
      addBlot(P.x + Math.cos(ang) * range * 0.55, P.y + Math.sin(ang) * range * 0.55, 70 * S, 0.45);
      spawnBurst(P.x + Math.cos(ang) * 70 * S, P.y + Math.sin(ang) * 70 * S, 'spark', 18, 420 * S);
      shake = Math.max(shake, 18); hitstop = Math.max(hitstop, 0.07);
    } else if (kind === 'quake') {
      const r = sg.radius * S;
      for (const e of enemies) {
        if (e.dead) continue;
        if (dist(P.x, P.y, e.x, e.y) < r + e.r * 0.5) {
          const dealt = damageEnemy(e, sg.dmg * bmul, { angle: Math.atan2(e.y - P.y, e.x - P.x), knock: sg.knock, heavy: true, guardBreak: true });
          if (dealt > 0 && !e.isBoss && !e.dead) { e.stun = Math.max(e.stun || 0, sg.stun); e.state = 'stun'; e.guardUp = false; }
        }
      }
      vfx.push({ seq: 'eliteRing', x: P.x, y: P.y, t: 0, dur: 0.42, size: r * 2 * (320 / 272) });
      artSlash('slashes', 'ureuk-seal', P.x, P.y - 12 * S, { scale: clamp(r / (172 * S), 1.0, 2.0), dur: 0.56, fade: 1.6, grow: 0.14 });
      artSlash('slashes', 'ureuk-wave', P.x, P.y, { scale: clamp(r / (118 * S), 1.0, 2.0), dur: 0.48, fade: 1.8, grow: 0.18 });
      addCrack(P.x, P.y, r * 0.9); addBlot(P.x, P.y, r * 0.6, 0.5);
      spawnDust(P.x, P.y);
      shake = Math.max(shake, 24); hitstop = Math.max(hitstop, 0.085);
      Sound.sfx('heavy');
    } else if (kind === 'firestorm') {
      for (let i = 0; i < 14; i++) {
        const a = ang + i * (TAU / 14);
        projectiles.push({
          enemy: false, x: P.x, y: P.y - 12 * S, vx: Math.cos(a) * 520 * S, vy: Math.sin(a) * 520 * S,
          r: 14 * S, dmg: 16 * bmul, life: 0.78, kind: 'goblin', pierce: true, hitSet: new Set(), angle: a, t: 0
        });
      }
      const alive = enemies.filter((e) => !e.dead).sort((a, b) => dist(P.x, P.y, a.x, a.y) - dist(P.x, P.y, b.x, b.y)).slice(0, 4);
      const pts = alive.length ? alive.map((e) => ({ x: e.x, y: e.y })) : [0, 1, 2, 3].map((i) => ({
        x: clamp(P.x + Math.cos(ang + i * 1.57) * 150 * S, arena.x + 46, arena.right - 46),
        y: clamp(P.y + Math.sin(ang + i * 1.57) * 150 * S, arena.y + 46, arena.bottom - 46)
      }));
      pts.forEach((p) => explosion(p.x, p.y, 96 * S, 30 * bmul, { burn: true, color: 'flame', knock: 160 }));
      artSlash('slashes', 'deulbul-seal', P.x, P.y - 14 * S, { scale: 1.12, dur: 0.58, fade: 1.5, grow: 0.16 });
      shake = Math.max(shake, 14);
    } else if (kind === 'shadow') {
      const alive = enemies.filter((e) => !e.dead).sort((a, b) => dist(P.x, P.y, a.x, a.y) - dist(P.x, P.y, b.x, b.y));
      const targets = alive.slice(0, sg.hits);
      let prev = { x: P.x, y: P.y };
      artSlash('slashes', 'saya-seal', P.x, P.y - 16 * S, { scale: 1.08, dur: 0.56, fade: 1.5, grow: 0.12, spin: 0.6 });
      if (targets.length === 0) {
        for (let i = 0; i < 6; i++) {
          const a = ang + i * (TAU / 6);
          artSlash('slashes', 'saya-cross', P.x + Math.cos(a) * 110 * S, P.y + Math.sin(a) * 110 * S - 10 * S, { rot: a + 0.5, scale: 1.0, dur: 0.34, grow: 0.3 });
        }
      } else {
        for (const e of targets) {
          const a = Math.atan2(e.y - prev.y, e.x - prev.x);
          artSlash('slashes', 'saya-cross', e.x, e.y - 22 * S, { rot: a + 0.6, scale: 1.25, dur: 0.32, grow: 0.25 });
          artSlash('slashes', 'splash', e.x, e.y, { rot: a + 1.2, scale: 1.0, dur: 0.34, alpha: 0.9, grow: 0.35 });
          vfx.push({ seq: 'justDash', x: e.x, y: e.y, angle: a, t: 0, size: 170 * S });
          addBlot(e.x, e.y, 40 * S, 0.4);
          spawnBurst(e.x, e.y, 'ink', 9, 250 * S);
          const dealt = damageEnemy(e, sg.dmg * bmul, { angle: a, knock: 60, heavy: true, guardBreak: true });
          if (dealt > 0) { e.bleedT = Math.max(e.bleedT, 3); e.bleedTick = 0.3; }
          prev = { x: e.x, y: e.y };
        }
        P.x = clamp(prev.x + rand(-36, 36) * S, arena.x + 30 * S, arena.right - 30 * S);
        P.y = clamp(prev.y + rand(34, 52) * S, arena.y + 30 * S, arena.bottom - 30 * S);
        clampArena(P, P.r + 2);
        const nt = nearestEnemy(P.x, P.y, 420 * S);
        if (nt) { P.aim = Math.atan2(nt.y - P.y, nt.x - P.x); P.face = Math.cos(P.aim) >= 0 ? 1 : -1; }
      }
      slowT = Math.max(slowT, 0.3); slowScale = 0.18;
      Sound.sfx('swingHeavy'); shake = Math.max(shake, 15);
    }
    if (!isSecond) gainSigil(0);
  }

  function hurtPlayer(dmg, sx, sy) {
    if (state !== 'playing' || roomPhase !== 'combat') return;
    if (P.dash) { if (!P.dash.perfect) triggerPerfect(); return; }
    if (P.invuln > 0 || P.castT > 0) return;
    dmg = Math.round(dmg);
    if (has('undyingSeal') && P.undyingLeft > 0 && P.hp - dmg <= 0) {
      P.undyingLeft--;
      P.hp = 1; P.invuln = 1.1;
      floatText(P.x, P.y - P.h * 0.85, '불멸의 인!', '#f5eedf', 28, '#b23a2c', 1.1);
      explosion(P.x, P.y, 132 * S, 40, { knock: 300, color: 'blood', shake: 16 });
      slashes.push({ kind: 'ring', x: P.x, y: P.y, r: 132 * S, t: 0, dur: 0.42, color: 'ivory', width: 12, heavy: true });
      Sound.sfx('sealBreak'); shake = Math.max(shake, 18); flashScreen = Math.max(flashScreen, 0.3); flashColor = '235,228,213';
      return;
    }
    P.hp = Math.max(0, P.hp - dmg);
    P.invuln = 0.8; P.hitFlash = 0.14;
    shake = Math.max(shake, 11);
    flashScreen = Math.max(flashScreen, 0.16); flashColor = '178,58,44';
    Sound.sfx('hurt');
    floatText(P.x, P.y - P.h * 0.72, '-' + dmg, '#f06a52', 22, '#141210', 0.8);
    spawnBurst(P.x, P.y - P.h * 0.35, 'ink', 8, 220 * S);
    if (sx !== undefined) {
      const a = Math.atan2(P.y - sy, P.x - sx);
      P.x = clamp(P.x + Math.cos(a) * 14 * S, arena.x + P.r, arena.right - P.r);
      P.y = clamp(P.y + Math.sin(a) * 14 * S, arena.y + P.r, arena.bottom - P.r);
    }
    if (has('iceArmor') && P.iceArmorCd <= 0) {
      P.iceArmorCd = 3;
      freezeNearby(P.x, P.y, 152 * S, 0.6, true);
      slashes.push({ kind: 'ring', x: P.x, y: P.y, r: 152 * S, t: 0, dur: 0.35, color: 'frost', width: 8 });
      Sound.sfx('freeze');
    }
    if (has('thornMail')) explosion(P.x, P.y, 112 * S, 22, { knock: 280, color: 'blood' });
    if (P.hp <= 0) die();
  }

  function updatePlayer(dt) {
    const hero = P.hero;
    P.invuln = Math.max(0, P.invuln - dt);
    P.hitFlash = Math.max(0, P.hitFlash - dt);
    P.flashIvory = Math.max(0, P.flashIvory - dt);
    P.dashCd = Math.max(0, P.dashCd - dt);
    P.iceArmorCd = Math.max(0, P.iceArmorCd - dt);
    P.castT = Math.max(0, P.castT - dt);
    if (P.comboTimer > 0 && !P.attack) { P.comboTimer -= dt; if (P.comboTimer <= 0) P.nextStep = 0; }
    if (P.comboRest > 0) P.comboRest -= dt;
    if (pendingSecondSigil > 0) {
      pendingSecondSigil -= dt;
      if (pendingSecondSigil <= 0) { pendingSecondSigil = 0; executeSigil(true); }
    }

    const mv = moveVec();
    const wantDash = dashDown(), wantSigil = sigilDown(), wantAtk = attackDown();
    const dashEdge = (wantDash && !prevDash) || input.tapDash;
    const sigilEdge = (wantSigil && !prevSigil) || input.tapSigil;
    input.tapDash = false; input.tapSigil = false;

    // 입력 버퍼: 대시/인장은 짧게 예약해 한 박자 어긋나도 받아 준다
    if (dashEdge) P.dashBuf = 0.22;
    if (sigilEdge && P.sigil >= TUNING.SIGIL_MAX) P.sigilBuf = 0.32;
    if (P.dashBuf > 0) {
      P.dashBuf -= dt;
      if (!P.dash && P.dashCd <= 0 && P.castT <= 0 && state === 'playing') { P.dashBuf = 0; startDash(mv); }
    }
    if (P.sigilBuf > 0) {
      P.sigilBuf -= dt;
      if (P.sigil >= TUNING.SIGIL_MAX && !P.dash && P.castT <= 0 && roomPhase === 'combat') { P.sigilBuf = 0; castSigil(); }
    }

    if (P.dash) {
      updateDash(dt);
    } else if (P.castT > 0) {
      P.moving = false;
    } else if (P.attack) {
      const a = P.attack;
      a.t += dt;
      if (!a.hit && a.t >= a.wind) { a.hit = true; resolvePlayerHit(a); }
      if (P.attack && a.t >= a.dur) finishSwing(a);
      P.moving = false;
    } else {
      const spd = P.speed * S;
      if (mv.m > 0.05) {
        const nx = mv.x / mv.m, ny = mv.y / mv.m;
        P.x += nx * spd * mv.m * dt; P.y += ny * spd * mv.m * dt;
        P.aim = Math.atan2(ny, nx);
        P.face = nx >= 0 ? 1 : -1;
        P.moving = true; P.moveBob += dt * 11;
      } else {
        P.moving = false;
      }
      clampArena(P, P.r + 2);
      if (wantAtk && P.comboRest <= 0 && roomPhase !== 'transition' && P.hp > 0) startSwing(mv);
    }
    prevDash = wantDash; prevSigil = wantSigil;
  }

  /* ── 적 상태이상/넉백 ─────────────────────────────────── */
  function tickStatus(e, dt) {
    if (e.burnT > 0) {
      e.burnT -= dt; e.burnTick -= dt;
      if (e.burnTick <= 0) { e.burnTick = 0.5; damageEnemy(e, 3, { dot: true, silent: true, color: '#e08040' }); }
    }
    if (e.dead || e.hp <= 0) return;
    if (e.bleedT > 0) {
      e.bleedT -= dt; e.bleedTick -= dt;
      if (e.bleedTick <= 0) { e.bleedTick = 0.55; damageEnemy(e, 2.2, { dot: true, silent: true, color: '#c8483a' }); }
    }
    if (e.slowT > 0) e.slowT -= dt;
    if (e.frozenT > 0) e.frozenT -= dt;
    if (e.fragileT > 0) e.fragileT -= dt;
  }

  function applyKnock(e, dt) {
    const k = Math.hypot(e.kx, e.ky);
    if (k < 8) { e.kx = 0; e.ky = 0; return; }
    e.x += e.kx * dt; e.y += e.ky * dt;
    const pad = e.isBoss ? e.r * 0.55 : e.r;
    const wall = clampArena(e, pad);
    if (wall && k > 230 * S && !e.wallHit) {
      e.wallHit = true;
      e.kx = 0; e.ky = 0;
      if (!e.isBoss) {
        if (has('shatterEcho')) {
          damageEnemy(e, 45, { heavy: true, silent: true, angle: 0, noKnock: true });
          if (!e.dead) { e.stun = Math.max(e.stun || 0, 0.8); e.state = 'stun'; e.guardUp = false; }
          floatText(e.x, e.y - e.h * 0.6, '파쇄!', '#f3ead8', 22, '#b23a2c');
          Sound.sfx('slam'); shake = Math.max(shake, 8);
        }
        addBlot(e.x, e.y, 30 * S, 0.3);
      }
      return;
    }
    const decay = Math.exp(-7.5 * dt);
    e.kx *= decay; e.ky *= decay;
    if (k < 90) e.wallHit = false;
  }

  /* ── 적 ───────────────────────────────────────────────── */
  function updateEnemy(e, dt, dtR) {
    if (e.isBoss) { updateBoss(e, dt, dtR); return; }
    if (e.dead) return;
    e.flash = Math.max(0, e.flash - dt);
    tickStatus(e, dt);
    if (e.dead) return;
    if (e.stun > 0 || e.state === 'stun') {
      e.stun -= dt;
      applyKnock(e, dt);
      if (e.stun <= 0) { e.stun = 0; e.state = 'approach'; e.cd = 0.4; e.guardUp = !!e.def.guard; e.atk = null; }
      return;
    }
    applyKnock(e, dt);
    const d = e.def;
    const spd = d.speed * S * (e.slowT > 0 ? 0.45 : 1);
    const dx = P.x - e.x, dy = P.y - e.y, dd = Math.hypot(dx, dy) || 1;
    const ux = dx / dd, uy = dy / dd;

    if (e.state === 'windup') {
      e.t += dt;
      if (e.t >= e.dur) enemyExecute(e);
      return;
    }
    if (e.state === 'attack') {
      e.t += dt;
      const a = e.atk;
      const step = a.speed * dt;
      e.x += Math.cos(a.angle) * step; e.y += Math.sin(a.angle) * step;
      e.dashDist += step;
      if (!a.hit && dist(P.x, P.y, e.x, e.y) < e.r + P.r + a.w * 0.22) {
        tryHitPlayer(a.dmg, e.x, e.y); a.hit = true;
      }
      const wall = clampArena(e, e.r);
      if (e.dashDist >= a.len || wall) {
        e.state = 'recover'; e.t = 0; e.dur = a.recover;
        if (wall) shake = Math.max(shake, 3);
      }
      return;
    }
    if (e.state === 'recover') {
      e.t += dt;
      if (e.t >= e.dur) { e.state = 'approach'; e.cd = rand(d.cd[0], d.cd[1]); e.atk = null; e.guardUp = !!d.guard; }
      return;
    }

    // approach
    e.face = dx >= 0 ? 1 : -1;
    e.cd -= dt;
    const ai = d.ai;
    let canAttack = false;
    if (ai === 'melee') {
      if (dd > d.atk.radius * S * 0.7) { e.x += ux * spd * dt; e.y += uy * spd * dt; }
      canAttack = dd < d.atk.radius * S + 16 * S;
    } else if (ai === 'brute') {
      if (dd > 80 * S) { e.x += ux * spd * dt; e.y += uy * spd * dt; }
      canAttack = dd < 152 * S;
    } else if (ai === 'rush') {
      if (dd > 196 * S) { e.x += ux * spd * dt; e.y += uy * spd * dt; }
      else if (dd < 120 * S) { e.x -= ux * spd * dt * 0.8; e.y -= uy * spd * dt * 0.8; }
      canAttack = dd < 252 * S && dd > 86 * S;
    } else if (ai === 'ranged') {
      const lo = d.keep[0] * S, hi = d.keep[1] * S;
      if (dd < lo) { e.x -= ux * spd * dt; e.y -= uy * spd * dt; }
      else if (dd > hi) { e.x += ux * spd * dt; e.y += uy * spd * dt; }
      else { e.x += -uy * spd * 0.45 * dt * e.strafeDir; e.y += ux * spd * 0.45 * dt * e.strafeDir; }
      canAttack = dd < hi + 90 * S && dd > 86 * S;
    } else if (ai === 'blink') {
      if (dd > 232 * S) { e.x += ux * spd * dt; e.y += uy * spd * dt; }
      if (e.cd <= 0 && dd < 330 * S) {
        const a2 = rand(0, TAU), rr = 94 * S;
        addBlot(e.x, e.y, 40 * S, 0.4);
        spawnBurst(e.x, e.y - e.h * 0.4, 'ink', 10, 160 * S);
        e.x = clamp(P.x + Math.cos(a2) * rr, arena.x + 40 * S, arena.right - 40 * S);
        e.y = clamp(P.y + Math.sin(a2) * rr, arena.y + 40 * S, arena.bottom - 40 * S);
        addBlot(e.x, e.y, 40 * S, 0.4);
        Sound.sfx('blink');
        enemyStartWindup(e);
        return;
      }
    }
    clampArena(e, e.r);
    if (e.cd <= 0 && canAttack && roomPhase === 'combat') enemyStartWindup(e);
  }

  function enemyStartWindup(e) {
    const d = e.def, a = d.atk;
    const ang = Math.atan2(P.y - e.y, P.x - e.x);
    e.face = Math.cos(ang) >= 0 ? 1 : -1;
    e.state = 'windup'; e.t = 0; e.dur = d.tele; e.guardUp = false;
    let atk;
    if (a.kind === 'sector') {
      const radius = a.radius * S;
      atk = { kind: 'sector', angle: ang, halfArc: a.arc, radius, dmg: a.dmg, recover: a.recover,
        tg: [{ shape: 'sector', x: e.x, y: e.y, angle: ang, halfArc: a.arc, radius }] };
    } else if (a.kind === 'circle') {
      const cx = clamp(e.x + Math.cos(ang) * a.offset * S, arena.x + 30 * S, arena.right - 30 * S);
      const cy = clamp(e.y + Math.sin(ang) * a.offset * S, arena.y + 30 * S, arena.bottom - 30 * S);
      const r = a.radius * S;
      atk = { kind: 'circle', cx, cy, radius: r, dmg: a.dmg, recover: a.recover,
        tg: [{ shape: 'circle', x: cx, y: cy, r, ring: !!a.eliteRing }] };
    } else if (a.kind === 'dash') {
      const len = a.len * S, w = a.w * S;
      atk = { kind: 'dash', angle: ang, len, w, speed: a.speed * S, dmg: a.dmg, recover: a.recover, hit: false,
        tg: [{ shape: 'line', x: e.x, y: e.y, angle: ang, len, w }] };
    } else if (a.kind === 'fan') {
      const n = a.count;
      const angles = [];
      for (let i = 0; i < n; i++) angles.push(ang + (i - (n - 1) / 2) * a.spread);
      const laneLen = (a.orb ? 300 : 370) * S, w = (a.orb ? 28 : 21) * S;
      atk = { kind: 'fan', angles, speed: a.speed, dmg: a.dmg, orb: !!a.orb, recover: a.recover,
        tg: angles.map((al) => ({ shape: 'line', x: e.x, y: e.y, angle: al, len: laneLen, w })) };
    }
    e.atk = atk;
  }

  function enemyExecute(e) {
    const a = e.atk;
    if (!a) { e.state = 'approach'; return; }
    if (a.kind === 'sector') {
      if (sectorHit(P.x, P.y, e.x, e.y, a.angle, a.halfArc, a.radius, P.r * 0.35)) tryHitPlayer(a.dmg, e.x, e.y);
      artSlash('slashes', 'saya-cross', e.x + Math.cos(a.angle) * a.radius * 0.5, e.y - 16 * S + Math.sin(a.angle) * a.radius * 0.5, { rot: a.angle + 0.45, scale: clamp(a.radius / (86 * S), 0.9, 1.6) * 1.05, dur: 0.24, grow: 0.22 });
      Sound.sfx('enemySlash');
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    } else if (a.kind === 'circle') {
      if (dist(P.x, P.y, a.cx, a.cy) < a.radius + P.r * 0.4) tryHitPlayer(a.dmg, a.cx, a.cy);
      explosionVisual(a.cx, a.cy, a.radius, 'enemy');
      shake = Math.max(shake, 7); Sound.sfx('slam');
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    } else if (a.kind === 'dash') {
      e.state = 'attack'; e.t = 0; e.dashDist = 0; a.hit = false;
      Sound.sfx('lunge'); a.hit = false;
    } else if (a.kind === 'fan') {
      for (const ang of a.angles) {
        projectiles.push({
          enemy: true, x: e.x, y: e.y, vx: Math.cos(ang) * a.speed * S, vy: Math.sin(ang) * a.speed * S,
          r: (a.orb ? 9 : 6) * S, dmg: a.dmg, life: 3.3, kind: a.orb ? 'orb' : 'arrow', angle: ang, t: 0
        });
      }
      Sound.sfx(a.orb ? 'shot' : 'arrow');
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    }
  }

  function separateEnemies() {
    for (let i = 0; i < enemies.length; i++) {
      const a = enemies[i];
      if (a.dead || a.isBoss) continue;
      for (let j = i + 1; j < enemies.length; j++) {
        const b = enemies[j];
        if (b.dead || b.isBoss) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const dd = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r;
        if (dd < min) {
          const push = (min - dd) / 2;
          a.x -= dx / dd * push; a.y -= dy / dd * push;
          b.x += dx / dd * push; b.y += dy / dd * push;
        }
      }
    }
  }

  /* ── 보스: 해를 가린 왕 ───────────────────────────────── */
  function bossEnterPhase2(e) {
    e.phase = 2; e.state = 'roar'; e.t = 0; e.dur = 1.25; e.atk = null; e.patternIdx = 0;
    VoiceLine('boss_2.mp3');
    Sound.sfx('bossRoar');
    slowT = Math.max(slowT, 0.4); slowScale = 0.3;
    shake = Math.max(shake, 16);
    flashScreen = Math.max(flashScreen, 0.35); flashColor = '196,60,40';
    eclipse = 1;
    floatText(e.x, e.y - e.h * 0.55, '일식이 내린다', '#f0dfd0', 30, '#b23a2c', 1.3);
    spawnBurst(e.x, e.y - e.h * 0.3, 'ink', 26, 460 * S);
    spawnBurst(e.x, e.y - e.h * 0.3, 'red', 18, 400 * S);
    addBlot(e.x, e.y, 120 * S, 0.5);
  }
  function VoiceLine(file) { Sound.voice(file, 0.85); }

  function bossStartNext(e) {
    const p2 = e.phase === 2;
    const order = p2 ? ['eclipse', 'radial', 'cross', 'fan', 'charge'] : ['radial', 'fan', 'cross', 'charge'];
    const pat = order[e.patternIdx % order.length];
    e.patternIdx++;
    const ang = Math.atan2(P.y - e.y, P.x - e.x);
    e.face = Math.cos(ang) >= 0 ? 1 : -1;
    e.state = 'windup'; e.t = 0; e.cd = 0;
    let atk;
    if (pat === 'radial') {
      const count = p2 ? 18 : 13, speed = (p2 ? 225 : 190) * S, dmg = p2 ? 12 : 11;
      atk = { kind: 'radial', count, speed, dmg, dur: 0.9, recover: 0.95,
        tg: [{ shape: 'circle', x: e.x, y: e.y, r: 120 * S, ring: true }] };
    } else if (pat === 'fan') {
      const halfArc = p2 ? 0.74 : 0.62, radius = (p2 ? 228 : 206) * S, dmg = p2 ? 23 : 18;
      atk = { kind: 'sector', angle: ang, halfArc, radius, dmg, dur: 0.85, recover: 0.8,
        tg: [{ shape: 'sector', x: e.x, y: e.y, angle: ang, halfArc, radius }] };
    } else if (pat === 'cross') {
      const base = ang + (p2 ? Math.PI / 8 : 0);
      const len = Math.hypot(arena.w, arena.h) * 1.2, w = 58 * S;
      const angles = [base, base + Math.PI / 4];
      atk = { kind: 'lines', angles, len, w, dmg: p2 ? 22 : 20, dur: 0.95, recover: 0.9,
        tg: angles.map((a) => ({ shape: 'line', x: e.x, y: e.y, angle: a, len, w, centered: true })) };
    } else if (pat === 'charge') {
      // 벽까지의 거리
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let tWall = 9999;
      if (ca > 0.001) tWall = Math.min(tWall, (arena.right - e.r - e.x) / ca);
      if (ca < -0.001) tWall = Math.min(tWall, (arena.x + e.r - e.x) / ca);
      if (sa > 0.001) tWall = Math.min(tWall, (arena.bottom - e.r - e.y) / sa);
      if (sa < -0.001) tWall = Math.min(tWall, (arena.y + e.r - e.y) / sa);
      const len = Math.max(240 * S, tWall);
      const w = 78 * S;
      atk = { kind: 'dash', angle: ang, len, w, speed: (p2 ? 1080 : 960) * S, dmg: p2 ? 26 : 22, dur: 0.82, recover: 0.55,
        staggerT: p2 ? 1.15 : 1.5, hit: false,
        tg: [{ shape: 'line', x: e.x, y: e.y, angle: ang, len, w }] };
    } else { // eclipse
      const pts = [{ x: P.x, y: P.y }];
      const n = p2 ? 4 : 0;
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), rr = rand(60, 170) * S;
        pts.push({ x: clamp(P.x + Math.cos(a) * rr, arena.x + 54 * S, arena.right - 54 * S), y: clamp(P.y + Math.sin(a) * rr, arena.y + 54 * S, arena.bottom - 54 * S) });
      }
      const r = 90 * S, dmg = 18;
      atk = { kind: 'circles', pts, r, dmg, dur: 1.15, recover: 1.0,
        tg: pts.map((p) => ({ shape: 'circle', x: p.x, y: p.y, r })) };
    }
    e.atk = atk; e.dur = atk.dur; atk.pat = pat;
  }

  function bossExecute(e) {
    const a = e.atk;
    if (!a) { e.state = 'idle'; e.cd = 0.6; return; }
    if (a.kind === 'radial') {
      const off = rand(0, TAU);
      for (let i = 0; i < a.count; i++) {
        const ang = off + i * (TAU / a.count);
        projectiles.push({ enemy: true, x: e.x, y: e.y - 40 * S, vx: Math.cos(ang) * a.speed, vy: Math.sin(ang) * a.speed, r: 9 * S, dmg: a.dmg, life: 5.5, kind: 'red', angle: ang, t: 0 });
      }
      slashes.push({ kind: 'ring', x: e.x, y: e.y, r: 140 * S, t: 0, dur: 0.3, color: 'red', width: 8 });
      Sound.sfx('shot'); shake = Math.max(shake, 6);
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    } else if (a.kind === 'sector') {
      if (sectorHit(P.x, P.y, e.x, e.y, a.angle, a.halfArc, a.radius, P.r * 0.35)) tryHitPlayer(a.dmg, e.x, e.y);
      artSlash('slashes', 'seoyeon-3', e.x + Math.cos(a.angle) * a.radius * 0.48, e.y - 30 * S + Math.sin(a.angle) * a.radius * 0.48, { rot: a.angle, scale: clamp(a.radius / (105 * S), 1.2, 2.4), dur: 0.4, grow: 0.25, fade: 1.8 });
      artSlash('slashes', 'splash', e.x + Math.cos(a.angle) * a.radius * 0.6, e.y - 10 * S + Math.sin(a.angle) * a.radius * 0.6, { rot: a.angle + 0.9, scale: 1.7, dur: 0.38, grow: 0.4 });
      addCrack(e.x + Math.cos(a.angle) * a.radius * 0.6, e.y + Math.sin(a.angle) * a.radius * 0.6, 80 * S);
      Sound.sfx('heavy'); shake = Math.max(shake, 10);
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    } else if (a.kind === 'lines') {
      let hitAny = false;
      for (const ang of a.angles) {
        artSlash('slashes', 'seoyeon-wave', e.x, e.y - 20 * S, {
          rot: ang, sx: (a.len * 1.02) / ((292 / 320) * 234 * S), sy: (a.w * 2.2) / ((139 / 320) * 234 * S), dur: 0.4, fade: 1.8, grow: 0.06
        });
        if (!hitAny && lineHit(P.x, P.y, e.x, e.y, ang, a.len, a.w, true, P.r * 0.4)) { tryHitPlayer(a.dmg, e.x, e.y); hitAny = true; }
      }
      Sound.sfx('swingHeavy'); shake = Math.max(shake, 12);
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    } else if (a.kind === 'charge' || a.kind === 'dash') {
      e.state = 'attack'; e.t = 0; e.dashDist = 0; a.hit = false; e.staggerShown = false;
      Sound.sfx('lunge');
    } else if (a.kind === 'circles') {
      for (const p of a.pts) {
        if (dist(P.x, P.y, p.x, p.y) < a.r + P.r * 0.4) tryHitPlayer(a.dmg, p.x, p.y);
        explosionVisual(p.x, p.y, a.r, 'red');
      }
      shake = Math.max(shake, 14); Sound.sfx('boom');
      e.state = 'recover'; e.t = 0; e.dur = a.recover;
    }
  }

  function updateBoss(e, dt, dtR) {
    e.flash = Math.max(0, e.flash - dt);
    if (e.state === 'intro') {
      e.t += dtR;
      if (e.t >= e.dur) { e.state = 'idle'; e.cd = 0.7; }
      return;
    }
    if (e.state === 'roar') {
      e.t += dtR;
      if (e.t >= e.dur) { e.state = 'idle'; e.cd = 0.45; }
      return;
    }
    if (e.state === 'die') {
      e.t += dtR;
      if (e.t >= e.dur && state === 'playing') endRun(true);
      return;
    }
    tickStatus(e, dt);
    if (e.state === 'stagger') {
      e.t += dt;
      if (e.t >= e.dur) { e.state = 'idle'; e.cd = 0.4; e.atk = null; }
      clampArena(e, e.r * 0.55);
      return;
    }
    if (e.state === 'windup') {
      e.t += dt;
      if (e.t >= e.dur) bossExecute(e);
      return;
    }
    if (e.state === 'attack') {
      e.t += dt;
      const a = e.atk;
      const step = a.speed * dt;
      e.x += Math.cos(a.angle) * step; e.y += Math.sin(a.angle) * step;
      e.dashDist += step;
      if (!a.hit && dist(P.x, P.y, e.x, e.y) < e.r + P.r + 26 * S) { tryHitPlayer(a.dmg, e.x, e.y); a.hit = true; }
      const wall = clampArena(e, e.r * 0.55);
      if (e.dashDist >= a.len || wall) {
        if (wall) { shake = Math.max(shake, 13); spawnDust(e.x, e.y); addCrack(e.x, e.y, 90 * S); Sound.sfx('slam'); }
        e.state = 'stagger'; e.t = 0; e.dur = a.staggerT || 1.4;
        floatText(e.x, e.y - e.h * 0.58, '빈틈!', '#f5eedf', 30, '#b23a2c', 1.2);
        Sound.sfx('clang');
      }
      return;
    }
    if (e.state === 'recover') {
      e.t += dt;
      if (e.t >= e.dur) { e.state = 'idle'; e.cd = e.phase === 2 ? 0.5 : 0.8; e.atk = null; }
      return;
    }
    // idle
    e.cd -= dt;
    const dx = P.x - e.x, dy = P.y - e.y, dd = Math.hypot(dx, dy) || 1;
    e.face = dx >= 0 ? 1 : -1;
    if (dd > 250 * S) { e.x += dx / dd * 55 * S * dt; e.y += dy / dd * 55 * S * dt; clampArena(e, e.r * 0.55); }
    if (e.cd <= 0 && roomPhase === 'combat') bossStartNext(e);
  }

  /* ── 피해/처치 ────────────────────────────────────────── */
  function damageEnemy(e, amount, o) {
    o = o || {};
    if (!e || e.dead) return 0;
    if (e.isBoss && (e.state === 'intro' || e.state === 'roar' || e.state === 'die')) return 0;
    let dmg = amount;
    if (e.isBoss && e.state === 'stagger') dmg *= 1.5;
    if (e.fragileT > 0) dmg *= 1.2;
    let guarded = false;
    if (e.def.guard && e.guardUp && !o.dot && e.state !== 'stun') {
      const front = ((P.x - e.x) * (e.face >= 0 ? 1 : -1)) > 0;
      if (front && !o.guardBreak) {
        if (o.heavy) {
          e.guardUp = false; e.stun = 1.25; e.state = 'stun'; e.atk = null;
          floatText(e.x, e.y - e.h * 0.65, '방패 파쇄!', '#f3ead8', 22, '#b23a2c');
          Sound.sfx('clang'); e.flash = 0.12;
          spawnBurst(e.x + (e.face >= 0 ? 14 : -14) * S, e.y - 12 * S, 'spark', 10, 220 * S);
        } else {
          dmg *= 0.25; guarded = true;
          spawnBurst(e.x + (e.face >= 0 ? 14 : -14) * S, e.y - 12 * S, 'spark', 5, 140 * S);
          Sound.sfx('clang');
        }
      }
    }
    dmg = Math.round(dmg * 10) / 10;
    if (dmg <= 0) return 0;
    e.hp -= dmg;
    totalDamage += dmg;
    if (!o.silent) e.flash = Math.max(e.flash, 0.09);
    if (!o.dot) {
      const col = guarded ? '#b9b1a0' : (o.crit ? '#f06a52' : (o.color || '#f1e9d9'));
      floatText(e.x + rand(-8, 8) * S, e.y - e.h * 0.62 - rand(0, 8) * S, (o.crit ? '치명 ' : '') + Math.round(dmg), col, o.crit ? 24 : 16, '#141210', 0.7);
    } else if (Math.random() < 0.5) {
      floatText(e.x + rand(-10, 10) * S, e.y - e.h * 0.55, String(Math.round(dmg)), o.color || '#d9cfbd', 12, '#141210', 0.5);
    }
    if (!e.isBoss && o.knock && !o.noKnock) {
      const ang = o.angle !== undefined ? o.angle : Math.atan2(e.y - P.y, e.x - P.x);
      e.kx += Math.cos(ang) * o.knock * S; e.ky += Math.sin(ang) * o.knock * S;
      if (Math.hypot(e.kx, e.ky) > 130) e.wallHit = false;
    }
    if (!o.dot) {
      spawnBurst(e.x + rand(-6, 6) * S, e.y - e.h * 0.4, 'ink', o.heavy ? 8 : 4, (o.heavy ? 240 : 170) * S);
      if (o.heavy || o.crit) addBlot(e.x, e.y, (o.heavy ? 38 : 28) * S, 0.3);
    }
    if (e.isBoss && e.phase === 1 && e.hp > 0 && e.hp <= e.maxHp * 0.55) bossEnterPhase2(e);
    if (e.hp <= 0) killEnemy(e, o);
    return dmg;
  }

  function killEnemy(e, o) {
    if (e.dead) return;
    e.dead = true;
    kills++;
    if (e.isBoss) {
      e.hp = 0; e.state = 'die'; e.t = 0; e.dur = 1.8;
      slowT = Math.max(slowT, 0.5); slowScale = 0.15;
      shake = Math.max(shake, 22);
      flashScreen = Math.max(flashScreen, 0.5); flashColor = '235,228,213';
      Sound.sfx('sealBreak');
      VoiceLine('boss_3.mp3');
      spawnBurst(e.x, e.y - e.h * 0.3, 'ink', 42, 540 * S);
      spawnBurst(e.x, e.y - e.h * 0.3, 'ivory', 26, 460 * S);
      addBlot(e.x, e.y, 130 * S, 0.6);
      vfx.push({ seq: 'reward', x: e.x, y: e.y, t: 0, size: 300 * S });
      slashes.push({ kind: 'ring', x: e.x, y: e.y, r: 240 * S, t: 0, dur: 0.6, color: 'ivory', width: 14, heavy: true });
      projectiles = projectiles.filter((p) => !p.enemy);
      return;
    }
    spawnBurst(e.x, e.y - e.h * 0.35, 'ink', 14, 270 * S);
    spawnBurst(e.x, e.y - e.h * 0.35, 'spark', 5, 190 * S);
    artSlash('slashes', 'shards', e.x, e.y - e.h * 0.35, { scale: 1.0, dur: 0.42, rot: rand(0, TAU), grow: 0.8, fade: 1.3, alpha: 0.92 });
    artSlash('slashes', 'splash', e.x, e.y, { scale: 1.1, dur: 0.4, rot: rand(0, TAU), grow: 0.4, alpha: 0.9 });
    addBlot(e.x, e.y, 34 * S, 0.42);
    Sound.sfx('die');
    if (has('soulHarvest')) { healPlayer(P.maxHp * 0.06, true); gainSigil(18); }
    if (has('thunderEcho')) zones.push({ kind: 'echo', x: e.x, y: e.y, r: 74 * S, t: 0, delay: 0.4, dmg: 20 });
  }

  function tryHitPlayer(dmg, sx, sy) {
    if (state !== 'playing' || roomPhase !== 'combat') return false;
    if (P.dash) { if (!P.dash.perfect) triggerPerfect(); return false; }
    if (P.invuln > 0 || P.castT > 0) return false;
    hurtPlayer(dmg, sx, sy);
    return true;
  }

  function explosion(x, y, r, dmg, opt) {
    opt = opt || {};
    slashes.push({ kind: 'blast', x, y, r, t: 0, dur: 0.32, color: opt.color || 'flame' });
    artSlash('slashes', 'deulbul-burst', x, y, { scale: clamp(r / (78 * S), 0.9, 2.0), dur: 0.34, grow: 0.3, fade: 2.0, rot: rand(-0.3, 0.3) });
    addBlot(x, y, r * 0.62, 0.38);
    for (const e of enemies) {
      if (e.dead) continue;
      if (dist(x, y, e.x, e.y) < r + e.r * 0.5) {
        const dealt = damageEnemy(e, dmg, { angle: Math.atan2(e.y - y, e.x - x), knock: opt.knock || 120, heavy: false, silentDot: true });
        if (dealt > 0 && opt.burn) { e.burnT = Math.max(e.burnT, 2.5); e.burnTick = Math.min(e.burnTick || 0.5, 0.3); }
      }
    }
    shake = Math.max(shake, opt.shake || 5);
    Sound.sfx('boom');
  }
  function explosionVisual(x, y, r, color) {
    artSlash('slashes', 'ureuk-smash', x, y, { scale: clamp(r / (86 * S), 0.9, 2.2), dur: 0.32, grow: 0.2, fade: 2.2 });
    artSlash('slashes', 'fissure', x, y, { scale: clamp(r / (120 * S), 0.8, 1.8), dur: 0.5, rot: rand(0, TAU), alpha: 0.75, fade: 1.4 });
    slashes.push({ kind: 'blast', x, y, r, t: 0, dur: 0.3, color });
    addBlot(x, y, r * 0.7, 0.42);
  }

  /* ── 투사체 ───────────────────────────────────────────── */
  function updateProjectiles(dt) {
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      let dead = p.life <= 0;
      if (!dead) {
        if (p.enemy) {
          if (P.dash) {
            if (dist(p.x, p.y, P.x, P.y) < p.r + P.r + 12 * S) { if (!P.dash.perfect) triggerPerfect(); dead = true; }
          } else if (P.invuln <= 0 && P.castT <= 0 && roomPhase === 'combat' && dist(p.x, p.y, P.x, P.y) < p.r + P.r * 0.75) {
            hurtPlayer(p.dmg, p.x, p.y); dead = true;
          }
        } else {
          for (const e of enemies) {
            if (e.dead || p.hitSet.has(e)) continue;
            if (dist(p.x, p.y, e.x, e.y) < p.r + e.r * 0.72) {
              const dealt = damageEnemy(e, p.dmg, { angle: p.angle, knock: p.kind === 'wave' ? 90 : 50, crit: !!p.crit });
              p.hitSet.add(e);
              if (dealt > 0 && has('blazingEdge') && p.kind === 'goblin') { e.burnT = Math.max(e.burnT, 2.5); e.burnTick = Math.min(e.burnTick || 0.5, 0.3); }
              if (!p.pierce) { dead = true; break; }
            }
          }
        }
      }
      if (!dead && (p.x < arena.x - 16 || p.x > arena.right + 16 || p.y < arena.y - 16 || p.y > arena.bottom + 16)) dead = true;
      if (dead) {
        if (p.kind === 'goblin' || p.kind === 'red' || p.kind === 'orb') {
          spawnBurst(clamp(p.x, arena.x, arena.right), clamp(p.y, arena.y, arena.bottom), p.kind === 'goblin' ? 'ember' : 'ink', 3, 80 * S);
        }
        projectiles.splice(i, 1);
      }
    }
  }

  function updateZones(dt) {
    for (let i = zones.length - 1; i >= 0; i--) {
      const z = zones[i];
      z.t += dt;
      if (z.t >= z.delay) {
        if (z.kind === 'flame') {
          explosion(z.x, z.y, z.r, z.dmg, { burn: true, color: 'flame', knock: 140 });
        } else if (z.kind === 'echo') {
          for (const e of enemies) {
            if (e.dead) continue;
            if (dist(z.x, z.y, e.x, e.y) < z.r + e.r * 0.5) damageEnemy(e, z.dmg, { angle: Math.atan2(e.y - z.y, e.x - z.x), knock: 120 });
          }
          lightningFX(z.x, z.y - 280 * S, z.x, z.y, true);
          slashes.push({ kind: 'ring', x: z.x, y: z.y, r: z.r, t: 0, dur: 0.3, color: 'thunder', width: 8 });
          addBlot(z.x, z.y, z.r * 0.55, 0.35); Sound.sfx('zap'); shake = Math.max(shake, 4);
        }
        zones.splice(i, 1);
      }
    }
  }

  /* ── FX ───────────────────────────────────────────────── */
  function floatText(x, y, text, color, size, stroke, dur) {
    if (texts.length > 40) texts.shift();
    texts.push({
      x, y, text, color: color || '#f1e9d9', size: size || 16,
      stroke: stroke || 'rgba(12,11,10,0.92)', t: 0, dur: dur || 0.75, rise: 40
    });
  }
  function spawnBurst(x, y, kind, n, speed, backX, backY) {
    if (particles.length > 170) return;
    const base = (backX !== undefined) ? Math.atan2(backY, backX) : null;
    for (let i = 0; i < n; i++) {
      const a = base !== null ? base + rand(-0.7, 0.7) : rand(0, TAU);
      const sp = speed * rand(0.35, 1);
      particles.push({
        x: x + rand(-4, 4) * S, y: y + rand(-4, 4) * S,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - (kind === 'ink' || kind === 'ember' ? 30 * S : 0),
        t: 0, life: rand(0.28, 0.62), size: rand(2, 5.5) * S, kind
      });
    }
  }
  function spawnDust(x, y) {
    for (let i = 0; i < 14; i++) {
      const a = rand(0, TAU), sp = rand(60, 220) * S;
      particles.push({ x, y: y + rand(-6, 6) * S, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.5 - 20 * S, t: 0, life: rand(0.4, 0.8), size: rand(4, 10) * S, kind: 'dust' });
    }
  }
  function addBlot(x, y, r, alpha) {
    if (decals.length > 44) decals.shift();
    decals.push({ kind: 'blot', x, y, r, rot: rand(0, TAU), alpha: alpha || 0.4, t: 0, life: rand(6, 9) });
  }
  function addCrack(x, y, r) {
    if (decals.length > 44) decals.shift();
    decals.push({ kind: 'crack', x, y, r, rot: rand(0, TAU), alpha: 0.85, t: 0, life: 5.5 });
  }
  function lightningFX(x1, y1, x2, y2, big) {
    const pts = [{ x: x1, y: y1 }];
    const seg = big ? 6 : 4;
    for (let i = 1; i < seg; i++) {
      const t = i / seg;
      const nx = lerp(x1, x2, t) + rand(-1, 1) * (big ? 22 : 14) * S;
      const ny = lerp(y1, y2, t) + rand(-1, 1) * (big ? 22 : 14) * S;
      pts.push({ x: nx, y: ny });
    }
    pts.push({ x: x2, y: y2 });
    slashes.push({ kind: 'bolt', pts, t: 0, dur: big ? 0.28 : 0.22, color: 'thunder', width: big ? 7 : 4 });
  }

  function updateFx(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += dt;
      if (p.t >= p.life) { particles.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const fr = Math.exp(-3.2 * dt);
      p.vx *= fr; p.vy *= fr;
      if (p.kind === 'ink') p.vy += 160 * S * dt;
      if (p.kind === 'ember') p.vy -= 60 * S * dt;
    }
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i]; s.t += dt;
      if (s.t >= s.dur) slashes.splice(i, 1);
    }
    for (let i = vfx.length - 1; i >= 0; i--) {
      const v = vfx[i]; v.t += dt;
      if (vfxDone(v)) vfx.splice(i, 1);
    }
    for (let i = texts.length - 1; i >= 0; i--) {
      const f = texts[i]; f.t += dt;
      if (f.t >= f.dur) texts.splice(i, 1);
    }
    for (let i = decals.length - 1; i >= 0; i--) {
      const d = decals[i]; d.t += dt;
      if (d.t >= d.life) decals.splice(i, 1);
    }
  }
  function vfxDone(v) {
    const seq = VFX_SEQ[v.seq];
    if (!seq) return true;
    if (seq.progress) return v.t >= (v.dur || 0.4);
    const total = seq.durs.reduce((a, b) => a + b, 0) / 1000;
    return v.t >= total;
  }

  /* ── 메인 스텝 ────────────────────────────────────────── */
  function stepGame(dt, dtR) {
    clock += dt;

    if (pendingResult) {
      pendingResult.t -= dtR;
      if (pendingResult.t <= 0) {
        const w = pendingResult.win; pendingResult = null; endRun(w); return;
      }
    }
    if (nextRoomAt > 0) {
      nextRoomAt -= dtR;
      if (nextRoomAt <= 0) {
        const n = nextRoomNum; nextRoomAt = 0;
        transitionTo(n); return;
      }
    }
    if (roomPhase === 'cleared') {
      if (doorDelay > 0) {
        doorDelay -= dtR;
        if (doorDelay <= 0) openDoors();
      }
      for (const d of doors) d.age += dtR;
    }

    if (roomPhase !== 'defeat' && P.hp > 0) updatePlayer(dt);

    for (const e of enemies) {
      if (e.dead && !e.isBoss) continue;
      updateEnemy(e, dt, dtR);
      if (state !== 'playing') return;
    }
    separateEnemies();

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.dead && !e.isBoss) enemies.splice(i, 1);
    }

    updateProjectiles(dt);
    if (state !== 'playing') return;
    updateZones(dt);
    updateFx(dt);

    if (roomPhase === 'combat' && !boss && enemies.length === 0) onRoomCleared();

    if (roomPhase === 'cleared' && doors.length) {
      for (const d of doors) {
        if (d.age > 0.25 && dist(P.x, P.y, d.tx, d.ty) < d.tr) { chooseDoor(d); break; }
      }
    }
  }

  /* ── 렌더러 ───────────────────────────────────────────── */
  function shadowAt(c, r) {
    c.save();
    c.scale(1, 0.42);
    c.drawImage(stampShadow, -r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
    c.restore();
  }

  function render() {
    const c = ctx;
    c.setTransform(DPR, 0, 0, DPR, 0, 0);
    c.clearRect(0, 0, W, H);
    let sx = 0, sy = 0;
    if (shake > 0.25) { sx = rand(-shake, shake); sy = rand(-shake, shake); }
    c.save();
    c.translate(sx, sy);
    c.drawImage(bgCanvas, 0, 0, W, H);
    if (room === 8 && eclipse > 0 && boss && boss.phase === 2) drawEclipse(c);
    c.save();
    c.beginPath(); c.rect(arena.x, arena.y, arena.w, arena.h); c.clip();
    drawDecals(c);
    drawZones(c);
    if (state === 'playing' || state === 'paused') drawTelegraphs(c);
    if (doors.length && (roomPhase === 'cleared' || roomPhase === 'transition')) drawDoors(c);

    if (P) {
      const list = [];
      for (const e of enemies) if (!e.dead || e.isBoss) list.push(e);
      list.push(P);
      list.sort((a, b) => a.y - b.y);
      for (const e of list) {
        if (e === P) drawPlayer(c); else drawEnemy(c, e);
      }
    }
    drawProjectiles(c);
    drawSlashes(c);
    drawVfx(c);
    drawParticles(c);
    drawTexts(c);
    c.restore();
    if (clearSeal) drawClearSeal(c);
    if (sigilBanner) drawSigilBanner(c);
    if (banner) drawBanner(c);
    if (flashScreen > 0) {
      c.fillStyle = 'rgba(' + flashColor + ',' + clamp(flashScreen, 0, 1).toFixed(3) + ')';
      c.fillRect(-40, -40, W + 80, H + 80);
    }
    c.restore();
    if (fadeA > 0) {
      c.fillStyle = 'rgba(6,5,4,' + clamp(fadeA, 0, 1).toFixed(3) + ')';
      c.fillRect(0, 0, W, H);
    }
  }

  function drawEclipse(c) {
    const bob = Math.sin(clock * 1.4) * 2 * S;
    c.save();
    c.fillStyle = 'rgba(120,20,14,' + (0.16 + 0.05 * Math.sin(clock * 2.2)).toFixed(3) + ')';
    c.fillRect(arena.x, arena.y, arena.w, arena.h);
    const cx = arena.cx, cy = arena.y + arena.h * 0.2 + bob, r = 96 * S;
    if (!artDraw(c, 'telegraph', 'eclipse', cx, cy, { scale: 1.28, rot: clock * 0.15, alpha: 0.95 })) {
      c.fillStyle = 'rgba(10,8,8,0.9)';
      c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(208,75,56,0.75)'; c.lineWidth = 3 * S;
      c.beginPath(); c.arc(cx, cy, r + 5 * S, 0, TAU); c.stroke();
      c.strokeStyle = 'rgba(208,75,56,0.22)'; c.lineWidth = 16 * S;
      c.beginPath(); c.arc(cx, cy, r + 16 * S, 0, TAU); c.stroke();
    }
    c.restore();
  }

  function drawDecals(c) {
    for (const d of decals) {
      const a = Math.min(1, d.t / 0.06) * (1 - smooth(d.life - 1.6, d.life, d.t)) * d.alpha;
      if (a <= 0.005) continue;
      c.save();
      c.globalAlpha = a;
      c.translate(d.x, d.y);
      c.rotate(d.rot);
      if (d.kind === 'blot') {
        const sc = d.r / 62;
        c.drawImage(stampBlot, -80 * sc, -80 * sc, 160 * sc, 160 * sc);
      } else {
        c.globalAlpha = a * 0.8;
        c.drawImage(stampCrack, -d.r, -d.r, d.r * 2, d.r * 2);
      }
      c.restore();
    }
  }

  function drawZones(c) {
    for (const z of zones) {
      const p = clamp(z.t / z.delay, 0, 1);
      if (z.kind === 'flame') {
        c.save();
        c.globalAlpha = 0.55 + 0.3 * Math.sin(clock * 16);
        c.strokeStyle = '#e07a3a'; c.lineWidth = 2.5 * S;
        c.beginPath(); c.arc(z.x, z.y, z.r * (0.9 + 0.1 * p), 0, TAU); c.stroke();
        c.globalAlpha = 0.13 + 0.1 * p;
        c.fillStyle = '#c9553a';
        c.beginPath(); c.arc(z.x, z.y, z.r * p, 0, TAU); c.fill();
        c.restore();
      } else if (z.kind === 'echo') {
        c.save();
        c.globalAlpha = 0.7;
        c.strokeStyle = '#a9cfe8'; c.lineWidth = 2.5 * S;
        c.beginPath(); c.arc(z.x, z.y, z.r * (1.15 - 0.35 * p), 0, TAU); c.stroke();
        c.globalAlpha = 0.25;
        c.fillStyle = '#a9cfe8';
        c.beginPath(); c.arc(z.x, z.y, z.r * p, 0, TAU); c.fill();
        c.restore();
      }
    }
  }

  /* ── 전조(텔레그래프) ─────────────────────────────────── */
  function drawTelegraphs(c) {
    for (const e of enemies) {
      if (e.dead || !e.atk || !e.atk.tg) continue;
      if (e.state !== 'windup') continue;
      const u = clamp(e.t / e.dur, 0, 1);
      for (const tg of e.atk.tg) drawTelegraph(c, tg, u, e);
    }
  }

  function drawTelegraph(c, tg, u, e) {
    if (drawTelegraphArt(c, tg, u, e)) return;
    drawTelegraphLegacy(c, tg, u);
  }

  /* v1.1.0: hades-telegraph 4셀(돌진→charge, 부채꼴→cleave, 원형→slam, 보스 2페 일식→eclipse).
     진행도(u)는 같은 그림을 마스크로 채워 넣어 보여 준다. */
  function drawTelegraphArt(c, tg, u, e) {
    if (!artReady('telegraph')) return false;
    let id = null;
    if (tg.shape === 'sector') id = 'cleave';
    else if (tg.shape === 'circle') id = (e && e.isBoss && e.phase === 2 && e.atk && e.atk.kind === 'circles') ? 'eclipse' : 'slam';
    else if (tg.shape === 'line') id = 'charge';
    if (!id) return false;
    const f = artFrame('telegraph', id);
    if (!f) return false;
    const fadeIn = clamp(u / 0.16, 0, 1);
    const hot = u > 0.78 ? (0.5 + 0.5 * Math.sin(clock * 42)) : 0;
    const baseA = (0.34 + 0.14 * u) * fadeIn;
    const fillA = (0.88 + 0.12 * hot) * fadeIn;
    const px = (f.rw * S) / f.w;   // 셀 1px → CSS px (권장 크기 기준)
    if (tg.shape === 'line') {
      const ref = f.ref || { len: 467, w: 110 };
      const sx = tg.len / (ref.len * px);
      const sy = tg.w / (ref.w * (f.rh * S / f.h));
      c.save();
      c.translate(tg.x, tg.y);
      c.rotate(tg.angle);
      if (tg.centered) c.translate(-tg.len / 2, 0);
      artDraw(c, 'telegraph', id, 0, 0, { sx: sx, sy: sy, alpha: baseA });
      const fillLen = Math.max(1, tg.len * easeOut(u));
      c.save();
      c.beginPath(); c.rect(0, -tg.w * 1.4, fillLen, tg.w * 2.8); c.clip();
      artDraw(c, 'telegraph', id, 0, 0, { sx: sx, sy: sy, alpha: fillA });
      c.restore();
      c.restore();
      return true;
    }
    if (tg.shape === 'circle') {
      const ref = f.ref || { radius: 229 };
      const k = tg.r / (ref.radius * px);
      artDraw(c, 'telegraph', id, tg.x, tg.y, { scale: k, alpha: baseA });
      const rp = Math.max(1, tg.r * easeOut(u));
      c.save();
      c.beginPath(); c.arc(tg.x, tg.y, rp, 0, TAU); c.clip();
      artDraw(c, 'telegraph', id, tg.x, tg.y, { scale: k, alpha: fillA });
      c.restore();
      return true;
    }
    const ref = f.ref || { radius: 432, half: 0.6283 };
    const k = tg.radius / (ref.radius * px);
    const angK = clamp(Math.sin(Math.min(Math.PI / 2, tg.halfArc)) / Math.sin(ref.half || 0.6283), 0.7, 2.3);
    artDraw(c, 'telegraph', id, tg.x, tg.y, { rot: tg.angle, scale: k, sy: angK, alpha: baseA });
    const rp = Math.max(1, tg.radius * easeOut(u));
    c.save();
    c.beginPath(); c.moveTo(tg.x, tg.y); c.arc(tg.x, tg.y, rp, tg.angle - tg.halfArc, tg.angle + tg.halfArc); c.closePath(); c.clip();
    artDraw(c, 'telegraph', id, tg.x, tg.y, { rot: tg.angle, scale: k, sy: angK, alpha: fillA });
    c.restore();
    return true;
  }

  function drawTelegraphLegacy(c, tg, u) {
    const pulse = u > 0.78 ? (0.35 + 0.35 * Math.sin(clock * 42)) : 0;
    const vfxImg = IMG['art/ink-combat-vfx.webp'];
    if (tg.shape === 'sector') {
      c.save();
      c.translate(tg.x, tg.y); c.rotate(tg.angle);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, tg.radius, -tg.halfArc, tg.halfArc); c.closePath();
      c.fillStyle = 'rgba(178,58,44,' + (0.10 + 0.08 * u).toFixed(3) + ')'; c.fill();
      const rp = tg.radius * easeOut(u);
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, Math.max(1, rp), -tg.halfArc, tg.halfArc); c.closePath();
      c.fillStyle = 'rgba(205,72,52,' + (0.18 + 0.16 * u + pulse).toFixed(3) + ')'; c.fill();
      c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, tg.radius, -tg.halfArc, tg.halfArc); c.closePath();
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(14,12,11,0.85)'; c.lineWidth = 6; c.stroke();
      c.strokeStyle = 'rgba(214,80,62,' + (0.85 + pulse).toFixed(2) + ')'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.arc(0, 0, tg.radius * 0.985, -tg.halfArc, tg.halfArc);
      c.strokeStyle = 'rgba(245,238,223,' + (0.22 + pulse * 1.2).toFixed(2) + ')'; c.lineWidth = 1.6; c.stroke();
      c.restore();
    } else if (tg.shape === 'circle') {
      if (tg.ring || tg.r >= 88 * S) {
        if (vfxImg) {
          const fi = 4 + Math.min(3, Math.floor(u * 4));
          const size = tg.r * 2 * (320 / 272);
          c.save();
          c.globalAlpha = 0.92;
          c.drawImage(vfxImg, (fi % 4) * 320, Math.floor(fi / 4) * 320, 320, 320, tg.x - size / 2, tg.y - size / 2, size, size);
          c.restore();
        }
        if (u > 0.8) {
          c.save();
          c.globalAlpha = 0.25 * pulse * 3;
          c.fillStyle = '#d6503e';
          c.beginPath(); c.arc(tg.x, tg.y, tg.r * 0.94, 0, TAU); c.fill();
          c.restore();
        }
      } else {
        c.save();
        c.fillStyle = 'rgba(178,58,44,' + (0.10 + 0.08 * u).toFixed(3) + ')';
        c.beginPath(); c.arc(tg.x, tg.y, tg.r, 0, TAU); c.fill();
        c.fillStyle = 'rgba(205,72,52,' + (0.18 + 0.16 * u + pulse).toFixed(3) + ')';
        c.beginPath(); c.arc(tg.x, tg.y, Math.max(1, tg.r * easeOut(u)), 0, TAU); c.fill();
        c.strokeStyle = 'rgba(14,12,11,0.85)'; c.lineWidth = 6;
        c.beginPath(); c.arc(tg.x, tg.y, tg.r, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(214,80,62,' + (0.85 + pulse).toFixed(2) + ')'; c.lineWidth = 3;
        c.beginPath(); c.arc(tg.x, tg.y, tg.r, 0, TAU); c.stroke();
        c.strokeStyle = 'rgba(245,238,223,' + (0.22 + pulse * 1.2).toFixed(2) + ')'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(tg.x, tg.y, tg.r * 0.985, 0, TAU); c.stroke();
        c.restore();
      }
    } else if (tg.shape === 'line') {
      c.save();
      c.translate(tg.x, tg.y); c.rotate(tg.angle);
      const x0 = tg.centered ? -tg.len / 2 : 0;
      c.fillStyle = 'rgba(178,58,44,' + (0.10 + 0.07 * u).toFixed(3) + ')';
      roundRectPath(c, x0, -tg.w / 2, tg.len, tg.w, Math.min(10 * S, tg.w * 0.3)); c.fill();
      c.fillStyle = 'rgba(205,72,52,' + (0.17 + 0.15 * u + pulse).toFixed(3) + ')';
      roundRectPath(c, x0, -tg.w / 2, Math.max(1, tg.len * easeOut(u)), tg.w, Math.min(10 * S, tg.w * 0.3)); c.fill();
      roundRectPath(c, x0, -tg.w / 2, tg.len, tg.w, Math.min(10 * S, tg.w * 0.3));
      c.strokeStyle = 'rgba(14,12,11,0.85)'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke();
      roundRectPath(c, x0, -tg.w / 2, tg.len, tg.w, Math.min(10 * S, tg.w * 0.3));
      c.strokeStyle = 'rgba(214,80,62,' + (0.85 + pulse).toFixed(2) + ')'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(x0 + 8 * S, 0); c.lineTo(x0 + tg.len - 8 * S, 0);
      c.strokeStyle = 'rgba(245,238,223,' + (0.18 + pulse * 1.1).toFixed(2) + ')'; c.lineWidth = 1.6; c.stroke();
      // 화살촉
      const hx = tg.centered ? tg.len / 2 : tg.len;
      c.beginPath(); c.moveTo(hx - 16 * S, -tg.w * 0.32); c.lineTo(hx, 0); c.lineTo(hx - 16 * S, tg.w * 0.32);
      c.strokeStyle = 'rgba(245,238,223,' + (0.4 + pulse).toFixed(2) + ')'; c.lineWidth = 2.4; c.stroke();
      c.restore();
    }
  }

  /* ── 문 ───────────────────────────────────────────────── */
  function pathArch(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + r);
    c.arc(x + r, y + r, r, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
  }

  function drawDoors(c) {
    for (const d of doors) drawDoor(c, d);
  }

  function drawDoor(c, d) {
    const pulse = 0.5 + 0.5 * Math.sin(clock * 4.2);
    const openP = clamp(d.age / 0.38, 0, 1);
    const isTop = d.side === 'top';
    const frameId = d.kind === 'boss' ? 'eclipse-gate' : (isTop ? 'north' : 'east');
    const themeKey = d.theme || (d.kind === 'heal' ? 'heal' : d.kind === 'boss' ? 'boss' : null);
    const iconId = (typeof THEME_ICON !== 'undefined' && THEME_ICON[themeKey]) || null;
    // ── 폴백: 아트가 없으면 기존 도형 아치
    if (!artReady('doors') || !artFrame('doors', frameId)) {
      c.save();
      if (isTop) {
        const w = 106 * S, h = 120 * S, x = arena.cx - w / 2, y = arena.y - 6 * S;
        drawArch(c, x, y, w, h, d, pulse, openP);
        drawDoorPlate(c, arena.cx, y + h + 26 * S, d, pulse, true);
      } else {
        const w = 96 * S, h = 128 * S, x = arena.right - 44 * S - w / 2, y = arena.cy - h / 2;
        drawArch(c, x, y, w, h, d, pulse, openP);
        drawDoorPlate(c, x - 10 * S, arena.cy, d, pulse, false);
      }
      c.restore();
      return;
    }
    const f = artFrame('doors', frameId);
    const dw = f.rw * S, dh = f.rh * S;
    const ppcX = dw / f.w, ppcY = dh / f.h;
    let ax, ay, iconX, iconY, plateX, plateY, plateCentered;
    if (isTop) {
      const base = arena.y + (d.kind === 'boss' ? 176 : 150) * S;
      ax = arena.cx; ay = base;
      iconX = (256 - f.ax * f.w) * ppcX;
      iconY = ((d.kind === 'boss' ? 246 : 236) - f.ay * f.h) * ppcY;
      plateX = arena.cx; plateY = base + 28 * S; plateCentered = true;
    } else {
      ax = arena.right - 66 * S; ay = arena.cy + 46 * S;
      iconX = (322 - f.ax * f.w) * ppcX;
      iconY = (206 - f.ay * f.h) * ppcY;
      plateX = ax - 124 * S; plateY = arena.cy + 10 * S; plateCentered = false;
    }
    const gx = ax + iconX, gy = ay + iconY;
    c.save();
    // 문 안쪽 은은한 빛
    const glow = stampGlow[themeKey === 'frost' ? 'frost' : themeKey === 'thunder' ? 'thunder' : themeKey === 'flame' ? 'flame' : themeKey === 'blood' ? 'red' : 'ivory'] || stampGlow.ivory;
    const gs = (isTop ? 176 : 144) * S;
    c.save();
    c.globalAlpha = 0.30 + 0.2 * pulse + 0.25 * openP;
    c.drawImage(glow, gx - gs / 2, gy - gs / 2, gs, gs);
    c.restore();
    // 수목 석문 아치 (열리면 살짝 차오르며 밝아진다)
    const sc = 0.93 + 0.07 * easeOut(openP);
    artDraw(c, 'doors', frameId, ax, ay, { scale: sc, alpha: 0.82 + 0.18 * openP });
    if (openP > 0) artDraw(c, 'doors', frameId, ax, ay, { scale: sc, alpha: 0.22 * openP, light: true });
    // 다음 방 보상: 문 안쪽에 뜨는 은총 테마 인장
    const iconSize = (isTop ? 46 : 40) * S;
    drawThemeIcon(c, gx, gy + Math.sin(clock * 2.6 + (isTop ? 0 : 1.2)) * 2.4 * S, iconId, d, iconSize, 0.86 + 0.14 * pulse);
    drawDoorPlate(c, plateX, plateY, d, pulse, plateCentered, iconId);
    c.restore();
  }

  function drawThemeIcon(c, x, y, iconId, d, size, alpha) {
    if (iconId && artReady('doors')) {
      if (artDraw(c, 'doors', iconId, x, y, { w: size, h: size, alpha: alpha })) return;
    }
    // 글자 인장 폴백 (질풍·보스 등 전용 아이콘이 없는 테마)
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = d.color || '#b23a2c';
    c.beginPath(); c.arc(x, y, size * 0.46, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(245,238,223,0.85)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f8f1e4';
    c.font = '700 ' + Math.round(size * 0.5) + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(d.glyph, x, y + size * 0.02);
    c.restore();
  }

  function drawArch(c, x, y, w, h, d, pulse, openP) {
    const r = w / 2;
    c.fillStyle = 'rgba(14,13,11,0.94)';
    pathArch(c, x - 6 * S, y - 6 * S, w + 12 * S, h + 12 * S, r + 6 * S); c.fill();
    c.strokeStyle = 'rgba(235,228,213,0.3)'; c.lineWidth = 1.4 * S;
    pathArch(c, x - 6 * S, y - 6 * S, w + 12 * S, h + 12 * S, r + 6 * S); c.stroke();
    c.fillStyle = 'rgba(8,7,6,0.97)';
    pathArch(c, x, y, w, h, r); c.fill();
    c.fillStyle = hexA(d.color, 0.10 + 0.08 * pulse + 0.2 * openP);
    pathArch(c, x + 6 * S, y + 8 * S, w - 12 * S, h - 8 * S, Math.max(2, r - 6 * S)); c.fill();
    c.strokeStyle = 'rgba(235,228,213,0.55)'; c.lineWidth = 2 * S;
    pathArch(c, x, y, w, h, r); c.stroke();
    c.strokeStyle = hexA(d.color, 0.75 + 0.25 * pulse); c.lineWidth = 1.4 * S;
    pathArch(c, x + 4 * S, y + 4 * S, w - 8 * S, h - 8 * S, Math.max(2, r - 4 * S)); c.stroke();
    // 가운데 인장
    const cx = x + w / 2, cy = y + h * 0.44, sr = 20 * S;
    c.fillStyle = hexA(d.color, 0.96);
    c.beginPath(); c.arc(cx, cy, sr, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(12,11,10,0.7)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f8f1e4';
    c.font = '700 ' + Math.round(sr * 1.22) + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(d.glyph, cx, cy + sr * 0.05);
    // 문턱
    c.strokeStyle = hexA(d.color, 0.5 + 0.3 * pulse); c.lineWidth = 2 * S;
    c.beginPath(); c.moveTo(x + 4 * S, y + h - 3 * S); c.lineTo(x + w - 4 * S, y + h - 3 * S); c.stroke();
  }

  function drawDoorPlate(c, px, py, d, pulse, centered, iconId) {
    const fs = Math.max(13, 15 * S);
    c.font = '700 ' + Math.round(fs) + 'px ' + SERIF;
    const tw = c.measureText(d.name).width;
    const sub = d.kind === 'boss' ? '들어가면 수문장과 맞선다' : d.kind === 'heal' ? '체력 35% 회복' : '들어가면 은총 3택 1';
    const sfs = Math.max(9.5, 10.5 * S);
    c.font = '600 ' + Math.round(sfs) + 'px ' + SANS;
    const sw = c.measureText(sub).width;
    const plateW = Math.max(tw + 48 * S, sw + 48 * S, 122 * S);
    const plateH = 42 * S;
    const x = centered ? px - plateW / 2 : px - plateW;
    const y = py - plateH / 2;
    c.fillStyle = 'rgba(232,224,206,0.96)';
    roundRectPath(c, x, y, plateW, plateH, 3 * S); c.fill();
    c.strokeStyle = hexA(d.color, 0.72 + 0.28 * pulse); c.lineWidth = 2 * S;
    roundRectPath(c, x + 3 * S, y + 3 * S, plateW - 6 * S, plateH - 6 * S, 2 * S); c.stroke();
    // 인장 원 (아트 아이콘 우선, 없으면 글자 인장)
    const gx = x + 19 * S, gy = y + plateH / 2;
    if (!(iconId && artReady('doors') && artDraw(c, 'doors', iconId, gx, gy, { w: 26 * S, h: 26 * S }))) {
      c.fillStyle = d.color;
      c.beginPath(); c.arc(gx, gy, 12.5 * S, 0, TAU); c.fill();
      c.fillStyle = '#f8f1e4';
      c.font = '700 ' + Math.round(13.5 * S) + 'px ' + SERIF;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(d.glyph, gx, gy + 1);
    }
    // 이름
    c.fillStyle = '#171512';
    c.font = '700 ' + Math.round(fs) + 'px ' + SERIF;
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    c.fillText(d.name, x + 36 * S, y + plateH * 0.5 - 1.5 * S);
    // 보조
    c.fillStyle = 'rgba(40,35,29,0.8)';
    c.font = '600 ' + Math.round(sfs) + 'px ' + SANS;
    c.fillText(sub, x + 36 * S, y + plateH * 0.5 + 12.5 * S);
  }

  /* ── 플레이어/적 그리기 ───────────────────────────────── */
  function drawPlayer(c) {
    const hero = P.hero;
    const sheet = IMG['art/hero.webp'];
    let col = 0;
    let bob = 0;
    if (P.attack) {
      const st = P.attack.step;
      col = st === 0 ? 1 : st === 1 ? 2 : 3;
      if (hero.combo.length === 2) col = st === 0 ? 1 : 3;
    } else if (P.dash) col = 1;
    else if (P.castT > 0) col = 2;
    else if (P.moving) bob = Math.sin(P.moveBob) * 2.2 * S;

    c.save();
    c.translate(P.x, P.y + bob);
    shadowAt(c, 28 * S);
    // 발밑 표식
    c.strokeStyle = 'rgba(235,228,213,0.22)'; c.lineWidth = 1.4;
    c.beginPath(); c.ellipse(0, 0, 22 * S, 8 * S, 0, 0, TAU); c.stroke();

    if (P.invuln > 0 && P.invuln < 0.78 && !P.dash && Math.floor(clock * 26) % 2 === 0) c.globalAlpha = 0.45;

    const h = P.h, dw = h * 1.0, dh = h;
    const cw = sheet.width / 4, ch = sheet.height / 4;
    const sx = col * cw, sy = hero.row * ch;
    c.save();
    c.scale(P.face, 1);
    if (P.dash) { c.rotate(0); }
    c.drawImage(sheet, sx, sy, cw, ch, -dw / 2, -dh * 0.9, dw, dh);
    if (P.hitFlash > 0) {
      const ws = getWhite('art/hero.webp');
      if (ws) { c.globalAlpha = Math.min(1, P.hitFlash / 0.12) * 0.85; c.drawImage(ws, sx, sy, cw, ch, -dw / 2, -dh * 0.9, dw, dh); }
    }
    if (P.flashIvory > 0) {
      const ws = getWhite('art/hero.webp');
      if (ws) { c.globalAlpha = Math.min(1, P.flashIvory / 0.2) * 0.5; c.drawImage(ws, sx, sy, cw, ch, -dw / 2, -dh * 0.9, dw, dh); }
    }
    c.restore();
    c.restore();
  }

  function drawEnemy(c, e) {
    if (e.isBoss) { drawBoss(c, e); return; }
    const d = e.def;
    const sh = SHEETS[d.sheet];
    const img = IMG[sh.src];
    if (!img) return;
    const cols = sh.cols, rows = sh.rows;
    const cw = img.width / cols, ch = img.height / rows;
    const col = d.cell % cols, row = Math.floor(d.cell / cols);
    const h = e.h, dw = h, dh = h;

    c.save();
    c.translate(e.x, e.y);
    shadowAt(c, e.r * 1.7);

    if (e.slowT > 0 && e.frozenT > 0) {
      c.strokeStyle = 'rgba(188,217,224,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.ellipse(0, 0, e.r * 1.5, e.r * 0.55, 0, 0, TAU); c.stroke();
    }
    if (e.state === 'windup' && e.t > e.dur * 0.45) {
      // 위협 표식
      const yy = -dh * 0.98 - 10 * S;
      const s2 = 1 + 0.18 * Math.sin(clock * 34);
      c.fillStyle = '#e0553f';
      c.save(); c.translate(0, yy); c.scale(s2, s2);
      c.beginPath(); c.moveTo(0, -8 * S); c.lineTo(5.5 * S, 0); c.lineTo(0, 8 * S); c.lineTo(-5.5 * S, 0); c.closePath(); c.fill();
      c.restore();
    }
    // 그림자 위 본체
    c.save();
    c.scale(e.face, 1);
    c.drawImage(img, col * cw, row * ch, cw, ch, -dw / 2, -dh * 0.9, dw, dh);
    if (e.flash > 0) {
      const ws = getWhite(sh.src);
      if (ws) { c.globalAlpha = Math.min(1, e.flash / 0.09) * 0.9; c.drawImage(ws, col * cw, row * ch, cw, ch, -dw / 2, -dh * 0.9, dw, dh); c.globalAlpha = 1; }
    }
    if (e.frozenT > 0) {
      const ws = getWhite(sh.src);
      if (ws) {
        c.globalAlpha = Math.min(0.55, e.frozenT * 0.55);
        c.drawImage(ws, col * cw, row * ch, cw, ch, -dw / 2, -dh * 0.9, dw, dh);
        c.globalAlpha = 1;
      }
    }
    if (e.guardUp) {
      // 방패 앞쪽 표시
      c.strokeStyle = 'rgba(235,228,213,0.5)'; c.lineWidth = 2;
      c.beginPath(); c.arc(dw * 0.36, -dh * 0.42, 14 * S, -1.1, 1.1); c.stroke();
    }
    c.restore();

    // 체력 바
    if (e.hp < e.maxHp) {
      const bw = Math.max(28 * S, e.r * 2.5), bh = 3.4 * S;
      const bx = -bw / 2, by = -dh * 1.0 - 6 * S;
      c.fillStyle = 'rgba(10,9,8,0.78)'; c.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
      c.fillStyle = '#c8483a'; c.fillRect(bx, by, bw * clamp(e.hp / e.maxHp, 0, 1), bh);
    }
    c.restore();
  }

  function drawBoss(c, e) {
    const img = IMG['art/boss.webp'];
    if (!img) return;
    const cols = 3, rows = 3;
    const cw = img.width / cols, ch = img.height / rows;
    let col = 0;
    if (e.state === 'windup' || e.state === 'roar' || e.state === 'intro') col = 1;
    if (e.state === 'attack' || e.state === 'stagger' || e.state === 'die') col = 2;
    const dw = e.h * (cw / ch), dh = e.h;

    c.save();
    c.translate(e.x, e.y);
    shadowAt(c, e.h * 0.3);
    if (e.state === 'stagger') {
      c.strokeStyle = 'rgba(235,228,213,' + (0.45 + 0.3 * Math.sin(clock * 12)).toFixed(2) + ')';
      c.lineWidth = 3 * S;
      c.beginPath(); c.ellipse(0, 0, 86 * S, 30 * S, 0, 0, TAU); c.stroke();
    }
    c.save();
    c.scale(e.face, 1);
    if (e.state === 'die') c.globalAlpha = clamp(1 - e.t / e.dur * 0.85, 0.1, 1);
    c.drawImage(img, col * cw, 1 * ch, cw, ch, -dw / 2, -dh * 0.9, dw, dh);
    if (e.flash > 0) {
      const ws = getWhite('art/boss.webp');
      if (ws) { c.globalAlpha = Math.min(1, e.flash / 0.09) * 0.85; c.drawImage(ws, col * cw, 1 * ch, cw, ch, -dw / 2, -dh * 0.9, dw, dh); c.globalAlpha = 1; }
    }
    c.restore();

    if (e.state === 'stagger') {
      const a = 0.7 + 0.3 * Math.sin(clock * 14);
      c.font = '700 ' + Math.round(22 * S) + 'px ' + SERIF;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = 'rgba(12,11,10,0.9)';
      c.fillText('빈틈', 0, -dh * 1.02 + 2);
      c.fillStyle = 'rgba(245,236,220,' + a.toFixed(2) + ')';
      c.fillText('빈틈', 0, -dh * 1.02);
    }
    c.restore();
  }

  /* ── 투사체 그리기 ────────────────────────────────────── */
  function drawProjectiles(c) {
    for (const p of projectiles) {
      if (p.kind === 'wave') {
        const drawn = artDraw(c, 'slashes', 'seoyeon-wave', p.x, p.y, { rot: p.angle, scale: clamp((p.w || 56 * S) / (62 * S), 0.8, 1.4), alpha: 0.96 });
        if (!drawn) {
          c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
          c.lineCap = 'round';
          c.strokeStyle = 'rgba(200,72,58,0.8)'; c.lineWidth = 11 * S;
          c.beginPath(); c.arc(-22 * S, 0, 30 * S, -0.95, 0.95); c.stroke();
          c.strokeStyle = 'rgba(245,238,223,0.95)'; c.lineWidth = 4 * S;
          c.beginPath(); c.arc(-22 * S, 0, 30 * S, -0.9, 0.9); c.stroke();
          c.restore();
        }
      } else if (p.kind === 'goblin') {
        c.save(); c.globalAlpha = 0.85;
        c.drawImage(stampGlow.flame, p.x - p.r * 3.6, p.y - p.r * 3.6, p.r * 7.2, p.r * 7.2);
        c.restore();
        if (!artDraw(c, 'slashes', 'deulbul-burst', p.x, p.y, { rot: p.angle + Math.PI / 2, scale: 0.5, alpha: 0.95 })) {
          c.save(); c.globalAlpha = 1;
          c.fillStyle = '#f6d7a8'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.52, 0, TAU); c.fill();
          c.fillStyle = '#e07a3a'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.86, 0, TAU); c.globalAlpha = 0.5; c.fill();
          c.restore();
        }
      } else if (p.kind === 'red' || p.kind === 'orb') {
        c.save();
        c.globalAlpha = 0.9;
        c.drawImage(p.kind === 'orb' ? stampGlow.frost : stampGlow.red, p.x - p.r * 3.2, p.y - p.r * 3.2, p.r * 6.4, p.r * 6.4);
        c.globalAlpha = 1;
        c.fillStyle = p.kind === 'orb' ? '#cfe6ee' : '#f3d9cf';
        c.beginPath(); c.arc(p.x, p.y, p.r * 0.62, 0, TAU); c.fill();
        c.restore();
      } else if (p.kind === 'arrow') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
        c.strokeStyle = '#e8ddc8'; c.lineWidth = 2.6 * S; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-16 * S, 0); c.lineTo(8 * S, 0); c.stroke();
        c.fillStyle = '#d6503e';
        c.beginPath(); c.moveTo(11 * S, 0); c.lineTo(3 * S, -4.5 * S); c.lineTo(3 * S, 4.5 * S); c.closePath(); c.fill();
        c.restore();
      }
    }
  }

  /* ── 참격/폭발 연출 ───────────────────────────────────── */
  function drawSlashes(c) {
    for (const s of slashes) {
      const p = clamp(s.t / s.dur, 0, 1);
      const e = easeOut(p);
      const col = COLORS[s.color] || s.color || COLORS.ivory;
      if (s.kind === 'art') {
        const alpha = (s.alpha !== undefined ? s.alpha : 1) * (s.hold ? (p < 0.6 ? 1 : clamp(1 - (p - 0.6) / 0.4, 0, 1)) : Math.max(0, 1 - Math.pow(p, s.fade || 2)));
        const sc = (s.scale !== undefined ? s.scale : 1) * (1 + (s.grow || 0) * e);
        const ok = artDraw(c, s.sheet || 'slashes', s.id, s.x, s.y, {
          rot: (s.rot || 0) + (s.spin || 0) * e, scale: sc, sx: s.sx, sy: s.sy, w: s.w, h: s.h,
          alpha: alpha, flipX: s.flipX, flipY: s.flipY
        });
        if (!ok) {
          // 이미지 로딩 실패 폴백: 최소한의 수묵 링
          c.save(); c.globalAlpha = alpha * 0.8;
          c.strokeStyle = col; c.lineWidth = 4 * S;
          c.beginPath(); c.arc(s.x, s.y, 36 * S * sc, 0, TAU); c.stroke();
          c.restore();
        }
        continue;
      }
      if (s.kind === 'arc') {
        const alpha = Math.max(0, 1 - p * p);
        const a0 = s.angle - s.arc;
        const a1 = s.angle - s.arc + 2 * s.arc * Math.min(1, e * 1.12);
        c.save();
        c.globalAlpha = alpha;
        c.lineCap = 'round';
        const rr = s.radius * (0.86 + 0.1 * e);
        if (s.heavy) {
          c.strokeStyle = 'rgba(12,11,10,0.55)'; c.lineWidth = s.width + 8;
          c.beginPath(); c.arc(s.x, s.y, rr, a0, a1); c.stroke();
          c.strokeStyle = col; c.lineWidth = s.width;
          c.beginPath(); c.arc(s.x, s.y, rr, a0, a1); c.stroke();
          c.strokeStyle = 'rgba(248,242,231,0.92)'; c.lineWidth = Math.max(2, s.width * 0.32);
          c.beginPath(); c.arc(s.x, s.y, rr, a0 + 0.07, Math.max(a0 + 0.08, a1 - 0.07)); c.stroke();
        } else {
          c.strokeStyle = 'rgba(12,11,10,0.45)'; c.lineWidth = s.width + 5;
          c.beginPath(); c.arc(s.x, s.y, rr, a0, a1); c.stroke();
          c.strokeStyle = col; c.lineWidth = s.width;
          c.beginPath(); c.arc(s.x, s.y, rr, a0, a1); c.stroke();
          c.strokeStyle = 'rgba(248,242,231,0.8)'; c.lineWidth = Math.max(1.5, s.width * 0.36);
          c.beginPath(); c.arc(s.x, s.y, rr, a0 + 0.05, Math.max(a0 + 0.06, a1 - 0.05)); c.stroke();
        }
        c.restore();
      } else if (s.kind === 'ring') {
        const alpha = (1 - p);
        const rr = s.r * (0.55 + 0.45 * e);
        c.save();
        c.globalAlpha = alpha;
        c.strokeStyle = 'rgba(12,11,10,0.55)'; c.lineWidth = (s.width || 8) + 6;
        c.beginPath(); c.arc(s.x, s.y, rr, 0, TAU); c.stroke();
        c.strokeStyle = col; c.lineWidth = s.width || 8;
        c.beginPath(); c.arc(s.x, s.y, rr, 0, TAU); c.stroke();
        if (s.heavy) {
          c.strokeStyle = 'rgba(248,242,231,0.9)'; c.lineWidth = Math.max(2, (s.width || 8) * 0.3);
          c.beginPath(); c.arc(s.x, s.y, rr * 0.985, 0, TAU); c.stroke();
        }
        c.restore();
      } else if (s.kind === 'blast') {
        const alpha = Math.max(0, 1 - p);
        const gr = stampGlow[s.color] || (s.color === 'dust' ? stampBlot : stampGlow.ivory);
        const size = s.r * 2 * (0.7 + 0.5 * e);
        c.save();
        c.globalAlpha = alpha * (s.color === 'dust' ? 0.85 : 0.95);
        c.drawImage(gr, s.x - size / 2, s.y - size / 2, size, size);
        c.globalAlpha = alpha * 0.9;
        c.strokeStyle = s.color === 'dust' ? 'rgba(210,190,160,0.5)' : col;
        c.lineWidth = 3.5 * S;
        c.beginPath(); c.arc(s.x, s.y, s.r * (0.5 + 0.5 * e), 0, TAU); c.stroke();
        c.restore();
      } else if (s.kind === 'beam') {
        const alpha = Math.max(0, 1 - p * p);
        const len = s.len * (s.centered ? 1 : (0.72 + 0.28 * e));
        const dir = s.centered ? -len / 2 : 0;
        c.save();
        c.translate(s.x, s.y); c.rotate(s.angle);
        c.globalAlpha = alpha;
        c.lineCap = 'butt';
        c.strokeStyle = 'rgba(12,11,10,0.6)'; c.lineWidth = s.w + 8;
        c.beginPath(); c.moveTo(dir, 0); c.lineTo(dir + len, 0); c.stroke();
        c.strokeStyle = col; c.lineWidth = s.w * (1 - p * 0.4);
        c.beginPath(); c.moveTo(dir, 0); c.lineTo(dir + len, 0); c.stroke();
        c.strokeStyle = 'rgba(248,242,231,0.92)'; c.lineWidth = Math.max(2, s.w * 0.3);
        c.beginPath(); c.moveTo(dir, 0); c.lineTo(dir + len, 0); c.stroke();
        c.restore();
      } else if (s.kind === 'bolt') {
        const alpha = Math.max(0, 1 - p);
        c.save();
        c.globalAlpha = alpha;
        c.lineJoin = 'round'; c.lineCap = 'round';
        c.strokeStyle = 'rgba(12,11,10,0.5)'; c.lineWidth = s.width + 5;
        c.beginPath(); c.moveTo(s.pts[0].x, s.pts[0].y);
        for (let i = 1; i < s.pts.length; i++) c.lineTo(s.pts[i].x, s.pts[i].y);
        c.stroke();
        c.strokeStyle = col; c.lineWidth = s.width;
        c.beginPath(); c.moveTo(s.pts[0].x, s.pts[0].y);
        for (let i = 1; i < s.pts.length; i++) c.lineTo(s.pts[i].x, s.pts[i].y);
        c.stroke();
        c.strokeStyle = 'rgba(248,246,240,0.9)'; c.lineWidth = Math.max(1.2, s.width * 0.34);
        c.beginPath(); c.moveTo(s.pts[0].x, s.pts[0].y);
        for (let i = 1; i < s.pts.length; i++) c.lineTo(s.pts[i].x, s.pts[i].y);
        c.stroke();
        c.restore();
      }
    }
  }

  function drawVfx(c) {
    const img = IMG['art/ink-combat-vfx.webp'];
    if (!img) return;
    for (const v of vfx) {
      const seq = VFX_SEQ[v.seq];
      if (!seq) continue;
      let fi = 0, alpha = 1;
      if (seq.progress) {
        fi = Math.min(3, Math.floor(clamp(v.t / (v.dur || 0.4), 0, 0.999) * 4));
        alpha = 1 - smooth((v.dur || 0.4) * 0.75, v.dur || 0.4, v.t);
      } else {
        const ms = v.t * 1000;
        let acc = 0, idx = 0;
        for (let i = 0; i < seq.durs.length; i++) {
          if (ms < acc + seq.durs[i]) { idx = i; break; }
          acc += seq.durs[i]; idx = i;
        }
        fi = seq.frames[idx];
        const total = seq.durs.reduce((a, b) => a + b, 0);
        alpha = clamp(1 - (ms - acc) / Math.max(1, total - acc + 60), 0.15, 1);
        if (v.seq === 'reward') alpha = 1 - smooth(total * 0.72, total, ms);
      }
      const sx = (fi % 4) * 320, sy = Math.floor(fi / 4) * 320;
      const size = v.size;
      c.save();
      c.globalAlpha = alpha;
      c.translate(v.x, v.y);
      if (seq.rot) c.rotate(v.angle || 0);
      c.drawImage(img, sx, sy, 320, 320, -size * seq.ax, -size * seq.ay, size, size);
      c.restore();
    }
  }

  function drawParticles(c) {
    for (const p of particles) {
      const k = 1 - p.t / p.life;
      c.globalAlpha = clamp(k, 0, 1) * (p.kind === 'dust' ? 0.5 : 0.9);
      switch (p.kind) {
        case 'ink': c.fillStyle = '#141210'; break;
        case 'spark': c.fillStyle = '#f2e8d6'; break;
        case 'ember': c.fillStyle = '#e07a3a'; break;
        case 'ivory': c.fillStyle = '#efe7d6'; break;
        case 'frost': c.fillStyle = '#cfe6ee'; break;
        case 'red': c.fillStyle = '#c8483a'; break;
        case 'dust': c.fillStyle = '#6b5f50'; break;
        default: c.fillStyle = '#efe7d6';
      }
      c.beginPath();
      c.arc(p.x, p.y, p.size * (p.kind === 'dust' ? (1.6 - k * 0.6) : (0.4 + k * 0.6)), 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  function drawTexts(c) {
    for (const f of texts) {
      const p = f.t / f.dur;
      const alpha = 1 - smooth(0.62, 1, p);
      if (alpha <= 0) continue;
      const rise = easeOut(clamp(p * 1.2, 0, 1)) * f.rise * S;
      const pop = f.t < 0.1 ? 1 + (1 - f.t / 0.1) * 0.35 : 1;
      c.save();
      c.globalAlpha = alpha;
      c.translate(f.x, f.y - rise);
      c.scale(pop, pop);
      c.font = '700 ' + Math.round(f.size * S * (f.size >= 24 ? 0.92 : 1)) + 'px ' + SERIF;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.strokeStyle = f.stroke; c.lineWidth = Math.max(3, f.size * 0.22 * S);
      c.strokeText(f.text, 0, 0);
      c.fillStyle = f.color; c.fillText(f.text, 0, 0);
      c.restore();
    }
  }

  /* ── 방 클리어 '파훼' 인장 ────────────────────────────── */
  function drawClearSeal(c) {
    const t = clearSeal.t, dur = clearSeal.dur;
    const p = clamp(t / dur, 0, 1);
    const inP = clamp(t / 0.13, 0, 1);
    const sc = 1.75 - 0.75 * easeOut(inP);
    const alpha = (p > 0.68 ? clamp(1 - (p - 0.68) / 0.32, 0, 1) : clamp(t / 0.045, 0, 1)) * 0.98;
    // v1.1.0: 문 이름표와 겹치지 않게 상단 안전 구역에 찍힌다 (문은 인장이 사라진 뒤 열린다)
    const size = Math.min(arena.w, arena.h) * 0.32;
    const cx = arena.cx, cy = arena.y + arena.h * 0.25;
    c.save();
    c.translate(cx, cy);
    c.globalAlpha = alpha;
    c.rotate(-0.07);
    c.scale(sc, sc);
    c.globalAlpha = alpha * 0.7;
    c.drawImage(stampBlot, -size * 0.95, -size * 0.78, size * 1.9, size * 1.56);
    c.globalAlpha = alpha;
    const artOk = artReady('doors') && artDraw(c, 'doors', 'clear', 0, 0, { w: size, h: size * (410 / 512) });
    if (artOk) {
      // 빈 전각 베이스(테두리·한지 크랙 유지) 위에 정확한 '파훼'를 명조로 얹는다
      const fs = Math.round(size * 0.325);
      c.font = '700 ' + fs + 'px ' + SERIF;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineJoin = 'round';
      const ty = size * 0.014;
      c.fillStyle = 'rgba(66,14,10,0.55)';
      c.fillText('파훼', 0, ty + Math.max(1.5, size * 0.012));
      c.strokeStyle = 'rgba(84,20,14,0.45)';
      c.lineWidth = Math.max(1.5, size * 0.012);
      c.strokeText('파훼', 0, ty);
      c.fillStyle = '#f5eedd';
      c.fillText('파훼', 0, ty);
    } else {
      c.fillStyle = '#b23a2c';
      roundRectPath(c, -size / 2, -size / 2, size, size, 8); c.fill();
      c.strokeStyle = 'rgba(245,238,223,0.92)'; c.lineWidth = Math.max(3, size * 0.03);
      roundRectPath(c, -size / 2 + size * 0.07, -size / 2 + size * 0.07, size * 0.86, size * 0.86, 4); c.stroke();
      c.fillStyle = '#f7f0e3';
      c.font = '700 ' + Math.round(size * 0.36) + 'px ' + SERIF;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('파훼', 0, size * 0.02);
    }
    c.restore();
  }

  function drawBanner(c) {
    const b = banner;
    const p = clamp(b.t / b.dur, 0, 1);
    const aIn = clamp(b.t / 0.18, 0, 1);
    const aOut = p > 0.72 ? clamp((1 - p) / 0.28, 0, 1) : 1;
    const a = Math.min(aIn, aOut);
    if (a <= 0) return;
    const cy = arena.y + arena.h * 0.15;
    const bw = Math.min(arena.w * 0.72, 460 * S);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = 'rgba(10,9,8,0.66)';
    c.fillRect(arena.cx - bw / 2, cy - 36 * S, bw, 76 * S);
    c.fillStyle = '#b23a2c';
    c.fillRect(arena.cx - bw / 2, cy + 38 * S, bw, 2.4 * S);
    c.fillStyle = '#f1e9d9';
    c.font = '700 ' + Math.round((b.title.length > 4 ? 27 : 32) * S) + 'px ' + SERIF;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(b.title, arena.cx, cy - 9 * S);
    c.fillStyle = '#cfc6b3';
    c.font = '600 ' + Math.round(13.5 * S) + 'px ' + SANS;
    c.fillText(b.sub, arena.cx, cy + 20 * S);
    c.restore();
  }

  function drawSigilBanner(c) {
    const b = sigilBanner;
    const p = clamp(b.t / b.dur, 0, 1);
    const a = Math.min(clamp(b.t / 0.1, 0, 1), p > 0.65 ? clamp((1 - p) / 0.35, 0, 1) : 1);
    const cy = arena.y + arena.h * 0.32;
    const scale = 1 + (1 - easeOut(clamp(b.t / 0.2, 0, 1))) * 0.4;
    c.save();
    c.globalAlpha = a;
    c.translate(arena.cx, cy);
    c.scale(scale, scale);
    c.fillStyle = 'rgba(10,9,8,0.52)';
    c.fillRect(-arena.w * 0.42, -34 * S, arena.w * 0.84, 68 * S);
    c.fillStyle = b.color || '#efe7d6';
    c.fillRect(-arena.w * 0.42, 33 * S, arena.w * 0.84, 2 * S);
    c.fillStyle = '#e8dfcc';
    c.font = '600 ' + Math.round(12.5 * S) + 'px ' + SANS;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('인 장 기', 0, -22 * S);
    c.font = '700 ' + Math.round(44 * S) + 'px ' + SERIF;
    c.strokeStyle = 'rgba(12,11,10,0.9)'; c.lineWidth = 6; c.lineJoin = 'round';
    c.strokeText(b.name, 0, 10 * S);
    c.fillStyle = '#f5eedf';
    c.fillText(b.name, 0, 10 * S);
    c.restore();
  }

  function roundRectPath(c, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  /* ── 메인 루프 ────────────────────────────────────────── */
  let lastTs = 0;

  function tick(dtR) {
    // 페이드
    if (fadeA < fadeTarget) fadeA = Math.min(fadeTarget, fadeA + dtR * 5.2);
    else if (fadeA > fadeTarget) fadeA = Math.max(fadeTarget, fadeA - dtR * 4.6);
    if (fadeCb && fadeA >= fadeTarget && fadeTarget === 1) {
      const cb = fadeCb; fadeCb = null; fadeTarget = 0; cb();
    }

    if (state === 'playing') {
      runTime += dtR;
      if (banner) { banner.t += dtR; if (banner.t >= banner.dur) banner = null; }
      if (sigilBanner) { sigilBanner.t += dtR; if (sigilBanner.t >= sigilBanner.dur) sigilBanner = null; }
      if (clearSeal) { clearSeal.t += dtR; if (clearSeal.t >= clearSeal.dur) clearSeal = null; }
      if (flashScreen > 0) flashScreen = Math.max(0, flashScreen - dtR * 2.3);
      if (shake > 0) { shake *= Math.exp(-dtR * 8.5); if (shake < 0.2) shake = 0; }

      if (hitstop > 0) {
        hitstop -= dtR;
      } else {
        let dt = dtR;
        if (slowT > 0) { slowT -= dtR; dt = dtR * slowScale; }
        stepGame(dt, dtR);
      }
      if (state === 'playing') updateHud();
    } else if (state === 'paused' || state === 'boon') {
      input.tapDash = false; input.tapSigil = false;
      if (sigilBanner && state === 'boon') { sigilBanner.t += dtR; if (sigilBanner.t >= sigilBanner.dur) sigilBanner = null; }
    } else {
      input.tapDash = false; input.tapSigil = false;
    }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    const now = ts / 1000;
    let dtR = now - lastTs;
    lastTs = now;
    if (!(dtR > 0) || dtR > 0.06) dtR = 0.016;
    tick(dtR);
    if (state !== 'loading' && state !== 'title' && state !== 'select') render();
    else if (state === 'select' || state === 'title') {
      // 화면 전환 중 캔버스 잔상 제거
      const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ── 이벤트 연결 & 초기화 ─────────────────────────────── */
  function bindUI() {
    $('btnEnter').addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); goSelect(); });
    $('btnBackTitle').addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); Sound.stopVoice(); goTitle(); });
    $('btnSortie').addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); startRun(selectedHero); });
    hudEl.pause.addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); togglePause(); });
    $('btnResume').addEventListener('click', () => { Sound.sfx('click'); togglePause(); });
    $('btnRestartP').addEventListener('click', () => { Sound.sfx('click'); $('pause').hidden = true; startRun(heroIdx); });
    $('btnChangeP').addEventListener('click', () => { Sound.sfx('click'); $('pause').hidden = true; goSelect(); });
    $('btnRetry').addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); $('result').hidden = true; startRun(heroIdx); });
    $('btnChange').addEventListener('click', () => { Sound.unlock(); Sound.sfx('click'); $('result').hidden = true; goSelect(); });
    // 첫 제스처에서 오디오 잠금 해제
    window.addEventListener('pointerdown', () => Sound.unlock(), { once: true, passive: true });
    window.addEventListener('resize', () => resize());
    window.addEventListener('orientationchange', () => setTimeout(resize, 120));
  }

  function init() {
    buildStamps();
    sigilRing = $('sigilRing');
    resize();
    renderHeroCards();
    bindTouch();
    bindKeys();
    bindUI();
    requestAnimationFrame(frame);
    Promise.all([loadImages(), loadArtMeta()]).then(() => {
      updateLoadMsg();
      $('loading').hidden = true;
      goTitle();
    });
  }

  /* ── 검증용 훅 (읽기/디버그) ──────────────────────────── */
  window.HadesDebug = {
    info() {
      return {
        state, room, roomPhase, mobile, S,
        hp: P ? Math.round(P.hp * 10) / 10 : null, maxHp: P ? P.maxHp : null,
        dashing: P ? !!P.dash : false, castT: P ? Math.round(P.castT * 100) / 100 : 0,
        pos: P ? { x: Math.round(P.x), y: Math.round(P.y) } : null,
        enemies: enemies.filter((e) => !e.dead).length,
        enemyStates: enemies.map((e) => ({ t: e.type, state: e.state, hp: Math.round(e.hp), x: Math.round(e.x), y: Math.round(e.y), rem: e.state === 'windup' ? Math.round((e.dur - e.t) * 1000) / 1000 : null, atk: e.atk ? e.atk.kind : null })),
        boons: P ? P.boonList.slice() : [],
        sigil: P ? Math.round(P.sigil) : 0,
        kills, perfectDodges, runTime: Math.round(runTime * 10) / 10,
        doors: doors.map((d) => ({ kind: d.kind, theme: d.theme, name: d.name, x: Math.round(d.tx), y: Math.round(d.ty) })),
        boss: boss ? { state: boss.state, hp: Math.round(boss.hp), maxHp: boss.maxHp, phase: boss.phase, atk: boss.atk ? boss.atk.kind : null, pat: boss.atk ? boss.atk.pat : null, rem: boss.state === 'windup' ? Math.round((boss.dur - boss.t) * 1000) / 1000 : null } : null,
        arena: { x: arena.x, y: arena.y, w: arena.w, h: arena.h },
        boonOptions: boonOptions.slice(),
        art: { meta: artMetaSource, sheets: { slashes: artReady('slashes'), doors: artReady('doors'), telegraph: artReady('telegraph') } },
        clearSeal: clearSeal ? { t: Math.round(clearSeal.t * 1000) / 1000, dur: clearSeal.dur } : null,
        doorDelay: Math.round(doorDelay * 1000) / 1000,
        doorAges: doors.map((d) => Math.round(d.age * 100) / 100)
      };
    },
    // 검증용 스테이징 훅 (기존 규칙·함수만 호출한다)
    windup(i) { const e = enemies[i]; if (e && !e.dead && e.state !== 'windup') { if (e.isBoss) { e.state = 'idle'; e.cd = 0; bossStartNext(e); } else { e.cd = 0; enemyStartWindup(e); } return true; } return false; },
    pickDoor(i) { if (doors[i]) { chooseDoor(doors[i]); return true; } return false; },
    forceEclipse(e) { if (boss) { boss.phase = 2; eclipse = 1; boss.state = 'idle'; boss.cd = 0; boss.patternIdx = 0; bossStartNext(boss); return true; } return false; },
    hurt(n) { if (P) { P.invuln = 0; P.dash = null; P.castT = 0; hurtPlayer(n === undefined ? 10 : n, P.x + 40, P.y); } },
    killRoom() { enemies.forEach((e) => { if (!e.dead && !e.isBoss) killEnemy(e, {}); }); },
    damageBoss(n) { if (boss && boss.state !== 'die' && boss.state !== 'intro' && boss.state !== 'roar') damageEnemy(boss, n, {}); },
    gotoRoom(n) { enterRoom(clamp(n, 1, 8)); state = 'playing'; },
    setHp(n) { if (P) P.hp = clamp(n, 0, P.maxHp); },
    fillSigil() { if (P) P.sigil = TUNING.SIGIL_MAX; },
    giveBoon(id) { if (P && BOON_BY_ID[id]) applyBoon(id); },
    teleport(x, y) { if (P) { P.x = x; P.y = y; clampArena(P, P.r + 2); } },
    setEnemyPassive(v) { window.__enemyPassive = !!v; }
  };

  init();
})();
