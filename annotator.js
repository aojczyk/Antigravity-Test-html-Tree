// Moduł niedestrukcyjnych adnotacji na screenshotach (Single Source of Truth)
// Zawiera silnik stabilizacji Steady Stroke (Lazy Radius + widoczna niteczka) oraz
// wektorowe wygładzanie po puszczeniu myszy (RDP + Chaikin), w 100% niezależny offline.
(function () {
  const COLORS = [
    { id: 'red', hex: '#ef4444', name: 'Czerwony' },
    { id: 'yellow', hex: '#facc15', name: 'Żółty' },
    { id: 'green', hex: '#22c55e', name: 'Zielony' },
    { id: 'blue', hex: '#3b82f6', name: 'Niebieski' },
    { id: 'white', hex: '#ffffff', name: 'Biały' },
    { id: 'black', hex: '#090a0c', name: 'Czarny (cenzura)' }
  ];

  function ensureLayer(node, filename) {
    if (!node.annotations) node.annotations = {};
    if (!node.annotations[filename]) {
      node.annotations[filename] = { visible: true, crop: null, items: [] };
    }
    const l = node.annotations[filename];
    if (typeof l.visible !== 'boolean') l.visible = true;
    if (!Array.isArray(l.items)) l.items = [];
    return l;
  }

  function distPtSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) return Math.hypot(px - x1, py - y1);
    let t = ((px - x1) * dx + (py - y1) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  // --- VECTOR BEAUTIFIER: RDP simplification + Chaikin curve smoothing ---
  function rdpSimplify(pts, eps) {
    if (pts.length <= 2) return pts;
    let maxDist = 0, idx = 0;
    const a = pts[0], b = pts[pts.length - 1];
    for (let i = 1; i < pts.length - 1; i++) {
      const d = distPtSeg(pts[i].x, pts[i].y, a.x, a.y, b.x, b.y);
      if (d > maxDist) { maxDist = d; idx = i; }
    }
    if (maxDist > eps) {
      const left = rdpSimplify(pts.slice(0, idx + 1), eps);
      const right = rdpSimplify(pts.slice(idx), eps);
      return left.slice(0, -1).concat(right);
    }
    return [a, b];
  }

  function chaikinSmooth(pts, iterations, closed) {
    let cur = pts;
    for (let it = 0; it < iterations; it++) {
      if (cur.length < 3) break;
      const next = [];
      if (!closed) next.push(cur[0]);
      const limit = closed ? cur.length : cur.length - 1;
      for (let i = 0; i < limit; i++) {
        const p0 = cur[i];
        const p1 = cur[(i + 1) % cur.length];
        next.push({ x: 0.75 * p0.x + 0.25 * p1.x, y: 0.75 * p0.y + 0.25 * p1.y });
        next.push({ x: 0.25 * p0.x + 0.75 * p1.x, y: 0.25 * p0.y + 0.75 * p1.y });
      }
      if (!closed) next.push(cur[cur.length - 1]);
      cur = next;
    }
    return cur;
  }

  function beautifyPoints(rawPts, strength) {
    if (!rawPts || rawPts.length < 4 || strength <= 0.05) return rawPts;
    const first = rawPts[0];
    const last = rawPts[rawPts.length - 1];
    // Compute total length to detect intentional loops (circling a bug on a screenshot)
    let totalLen = 0;
    for (let i = 1; i < rawPts.length; i++) {
      totalLen += Math.hypot(rawPts[i].x - rawPts[i - 1].x, rawPts[i].y - rawPts[i - 1].y);
    }
    const endDist = Math.hypot(last.x - first.x, last.y - first.y);
    const isLoop = totalLen > 0.08 && endDist < Math.min(0.06, totalLen * 0.22);

    // 1. Remove micro-jitter with RDP
    const eps = 0.002 + strength * 0.0055;
    let pts = rdpSimplify(rawPts, eps);
    if (pts.length < 3) return pts;

    // 2. Smooth corners with Chaikin subdivision (2-3 passes)
    const passes = strength > 0.5 ? 3 : 2;
    pts = chaikinSmooth(pts, passes, isLoop);
    if (isLoop && pts.length > 2) pts.push({ x: pts[0].x, y: pts[0].y });
    return pts;
  }

  function mountShotAnnotator(container, opts) {
    const { node, filename, imgSrc, onChange, onSaveData, navHtml, onNavPrev, onNavNext } = opts;
    const layer = ensureLayer(node, filename);

    let tool = 'pen'; // pen | marker | redact | text | move | erase | crop
    let color = '#ef4444';
    let brushSize = 6;
    let lazyRadiusPx = 10; // Steady Stroke pulled-string radius in screen px
    let isDrawing = false;
    let currentStroke = null;
    let lazyPointerCss = null; // {x, y} in canvas CSS pixels
    let lazyBrushCss = null;   // {x, y} in canvas CSS pixels
    let cropBox = null;        // { x, y, w, h } in normalized 0..1 while editing crop
    let cropDrag = null;       // { mode: 'move'|'new'|'n'|'s'|'e'|'w'|'nw'|'ne'|'sw'|'se', startPt, startBox }
    let moveDrag = null;       // { item, mode: 'move'|'nw'|'ne'|'sw'|'se', startPt, origBox }
    let selectedOverlay = null;
    let showCropUncropped = false;
    const overlayImgCache = new Map();

    container.innerHTML = `
      <div class="ann-root" style="display:flex; flex-direction:column; gap:10px; height:100%;">
        <div class="ann-bar" style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; background:var(--surface-2); border:1px solid var(--border); border-radius:8px; padding:7px 10px;">
          <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
            <button class="btn active" data-atool="pen" title="Płynny pędzel ze stabilizacją Steady Stroke">Pędzel</button>
            <button class="btn" data-atool="marker" title="Półprzezroczysty zakreślacz / mazak">Mazak</button>
            <button class="btn" data-atool="redact" title="Zamazywanie (kryjący pasek)">Zamaż</button>
            <button class="btn" data-atool="bubble" title="Wstaw dymek z tekstem i ruchomym grotem wskazującym błąd">Dymek</button>
            <button class="btn" data-atool="text" title="Kliknij na zdjęciu, aby dodać prosty napis">Tekst</button>
            <button class="btn" data-atool="move" title="Przesuń / skaluj dymki, wklejone screeny (Ctrl+V) lub tekst">Przesuń</button>
            <button class="btn" data-atool="crop" title="Zaznacz obszar do wykadrowania (niedestrukcyjnie)">Crop</button>
            <button class="btn" data-atool="erase" title="Kliknij element na warstwie, aby go usunąć">Gumka</button>
          </div>

          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <div class="ann-colors" style="display:flex; align-items:center; gap:4px;">
              ${COLORS.map(c => `<button data-acolor="${c.hex}" title="${c.name}" style="width:18px; height:18px; border-radius:50%; border:2px solid ${c.hex === color ? '#fff' : 'var(--border-strong)'}; background:${c.hex}; cursor:pointer; padding:0;"></button>`).join('')}
            </div>
            <label style="display:inline-flex; align-items:center; gap:4px; color:var(--muted); font-size:11px; margin-left:4px;">
              Grubość
              <input id="ann-size" type="range" min="2" max="36" value="${brushSize}" style="width:60px; accent-color:var(--accent);" />
            </label>
            <label style="display:inline-flex; align-items:center; gap:4px; color:var(--muted); font-size:11px;" title="Niteczka stabilizacji Steady Stroke + wygładzanie krzywej">
              Korekta (<span id="ann-smooth-val">${lazyRadiusPx}px</span>)
              <input id="ann-smooth" type="range" min="0" max="60" value="${lazyRadiusPx}" style="width:72px; accent-color:var(--accent);" />
            </label>
            <button class="btn" id="ann-reset-tools" style="padding:3px 7px; font-size:11px;" title="Przywróć domyślne ustawienia narzędzi (Pędzel, czerwony, grubość 6, korekta 10px)">Reset narzędzi</button>
          </div>

          <div style="display:flex; align-items:center; gap:4px; flex-wrap:wrap;">
            <button class="btn primary" id="ann-add-tail" style="display:none;" title="Dodaj kolejny ogonek (2, 3...) do zaznaczonego dymka">+ Ogonek</button>
            <button class="btn" id="ann-rem-tail" style="display:none;" title="Usuń ostatni ogonek z zaznaczonego dymka">− Ogonek</button>
            <button class="btn primary" id="ann-apply-crop" style="display:none;" title="Zatwierdź kadr (Enter)">Zastosuj crop</button>
            <button class="btn" id="ann-toggle-vis" title="Pokaż / ukryj warstwę adnotacji (podgląd oryginału)">${layer.visible ? 'Warstwa: WŁ' : 'Oryginał (ukryta)'}</button>
            <button class="btn" id="ann-reset-crop" style="display:${layer.crop ? 'inline-flex' : 'none'};" title="Cofnij kadrowanie do pełnego oryginału">Reset crop</button>
            <button class="btn" id="ann-undo" title="Cofnij ostatni element (Ctrl+Z)">Cofnij</button>
            <button class="btn danger" id="ann-clear" title="Usuń wszystkie adnotacje z tego zdjęcia">Wyczyść</button>
            <button class="btn primary" id="ann-save" title="Zapisz warstwę w data.js">Zapisz</button>
            <button class="btn" id="ann-export" title="Pobierz spłaszczony obraz PNG z naniesionymi uwagami">PNG</button>
          </div>
        </div>

        <div class="ann-stage" style="position:relative; display:flex; align-items:center; justify-content:center; background:#0b0c0e; border:1px solid var(--border); border-radius:8px; padding:10px; min-height:360px; overflow:hidden;">
          <canvas id="ann-canvas" style="max-width:100%; max-height:66vh; display:block; cursor:crosshair; touch-action:none; border-radius:4px;"></canvas>
          <input id="ann-bubble-input" type="text" placeholder="Wpisz tekst w dymku..." style="display:none; position:absolute; z-index:20; background:#ffffff; color:#111318; border:2px solid #3b82f6; border-radius:8px; padding:6px 10px; font-size:13px; font-weight:600; text-align:center; outline:none; box-shadow:0 8px 24px rgba(0,0,0,0.45);" />
        </div>
        ${navHtml || ''}
      </div>
    `;

    const canvas = container.querySelector('#ann-canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    let imgLoaded = false;

    function activeCrop() {
      if (!layer.visible || showCropUncropped || !layer.crop) {
        return { x: 0, y: 0, w: 1, h: 1 };
      }
      return layer.crop;
    }

    function updateCanvasResolution() {
      if (!imgLoaded) return;
      const c = activeCrop();
      const cw = Math.max(1, Math.round(img.naturalWidth * c.w));
      const ch = Math.max(1, Math.round(img.naturalHeight * c.h));
      // Full native sharpness (up to 4K) so UI details & bugs on screenshots stay razor-sharp
      const scaleDown = Math.min(1, 3840 / Math.max(cw, ch));
      canvas.width = Math.max(1, Math.round(cw * scaleDown));
      canvas.height = Math.max(1, Math.round(ch * scaleDown));
    }

    function normToCanvas(nx, ny) {
      const c = activeCrop();
      return {
        x: ((nx - c.x) / c.w) * canvas.width,
        y: ((ny - c.y) / c.h) * canvas.height
      };
    }

    function cssToNorm(cssX, cssY) {
      const rect = canvas.getBoundingClientRect();
      const cx = cssX / Math.max(1, rect.width);
      const cy = cssY / Math.max(1, rect.height);
      const c = activeCrop();
      return {
        x: Math.max(0, Math.min(1, c.x + cx * c.w)),
        y: Math.max(0, Math.min(1, c.y + cy * c.h))
      };
    }

    function cssToCanvas(cssX, cssY) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (cssX / Math.max(1, rect.width)) * canvas.width,
        y: (cssY / Math.max(1, rect.height)) * canvas.height
      };
    }

    function eventToCss(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function drawStroke(item) {
      const pts = item.points;
      if (!pts || pts.length === 0) return;
      const c = activeCrop();
      const lw = Math.max(1.5, (item.size / 1000) * (canvas.width / c.w));

      ctx.save();
      ctx.globalAlpha = item.alpha ?? 1;
      ctx.strokeStyle = item.color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();

      const p0 = normToCanvas(pts[0].x, pts[0].y);
      if (pts.length === 1) {
        ctx.fillStyle = item.color;
        ctx.arc(p0.x, p0.y, lw / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.moveTo(p0.x, p0.y);
        for (let i = 1; i < pts.length - 1; i++) {
          const pi = normToCanvas(pts[i].x, pts[i].y);
          const pn = normToCanvas(pts[i + 1].x, pts[i + 1].y);
          ctx.quadraticCurveTo(pi.x, pi.y, (pi.x + pn.x) / 2, (pi.y + pn.y) / 2);
        }
        const last = normToCanvas(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.lineTo(last.x, last.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawText(item) {
      const p = normToCanvas(item.x, item.y);
      const c = activeCrop();
      const fontSize = Math.max(13, Math.round((item.size * 2.2 / 1000) * (canvas.width / c.w)));
      ctx.save();
      ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      const metrics = ctx.measureText(item.text);
      const padX = 8, padY = 5;
      const bw = metrics.width + padX * 2;
      const bh = fontSize + padY * 2;

      ctx.fillStyle = 'rgba(15, 17, 21, 0.85)';
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(p.x - padX, p.y - fontSize - padY + 2, bw, bh, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = item.color;
      ctx.fillText(item.text, p.x, p.y);
      ctx.restore();
    }

    function drawOverlayImage(item) {
      let im = overlayImgCache.get(item.dataUrl);
      if (!im) {
        im = new Image();
        im.onload = () => render();
        im.src = item.dataUrl;
        overlayImgCache.set(item.dataUrl, im);
      }
      if (!im.complete || !im.naturalWidth) return;
      const p1 = normToCanvas(item.x, item.y);
      const p2 = normToCanvas(item.x + item.w, item.y + item.h);
      const pxRatio = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 10 * pxRatio;
      ctx.drawImage(im, p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = (tool === 'move' && item === selectedOverlay) ? 'rgba(59,130,246,0.95)' : 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.2 * pxRatio;
      ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);

      // Sleek graphic corner L-brackets for proportional scaling when selected in Przesuń mode
      if (tool === 'move' && item === selectedOverlay) {
        const bx = p1.x, by = p1.y, bw = p2.x - p1.x, bh = p2.y - p1.y;
        const arm = Math.min(12 * pxRatio, bw * 0.28, bh * 0.28);
        const drawCorners = (strokeColor, width) => {
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = width;
          ctx.lineCap = 'square';
          ctx.beginPath();
          ctx.moveTo(bx, by + arm); ctx.lineTo(bx, by); ctx.lineTo(bx + arm, by);
          ctx.moveTo(bx + bw - arm, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + arm);
          ctx.moveTo(bx, by + bh - arm); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + arm, by + bh);
          ctx.moveTo(bx + bw - arm, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - arm);
          ctx.stroke();
        };
        drawCorners('rgba(0, 0, 0, 0.72)', 4 * pxRatio);
        drawCorners('#ffffff', 2 * pxRatio);
      }
      ctx.restore();
    }

    function hitTestOverlay(item, cssPt) {
      if (!item || item.type !== 'image') return null;
      const rect = canvas.getBoundingClientRect();
      const c = activeCrop();
      const bx = ((item.x - c.x) / c.w) * rect.width;
      const by = ((item.y - c.y) / c.h) * rect.height;
      const bw = (item.w / c.w) * rect.width;
      const bh = (item.h / c.h) * rect.height;
      const hit = 11;
      const nearL = Math.abs(cssPt.x - bx) <= hit;
      const nearR = Math.abs(cssPt.x - (bx + bw)) <= hit;
      const nearT = Math.abs(cssPt.y - by) <= hit;
      const nearB = Math.abs(cssPt.y - (by + bh)) <= hit;
      if (nearL && nearT) return 'nw';
      if (nearR && nearT) return 'ne';
      if (nearL && nearB) return 'sw';
      if (nearR && nearB) return 'se';
      if (cssPt.x >= bx && cssPt.x <= bx + bw && cssPt.y >= by && cssPt.y <= by + bh) return 'move';
      return null;
    }

    function drawBubble(item) {
      const c = activeCrop();
      const center = normToCanvas(item.x, item.y);
      const rx = (item.rx / c.w) * canvas.width;
      const ry = (item.ry / c.h) * canvas.height;
      const pxRatio = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
      const strokeCol = (item.color && item.color !== '#ffffff') ? item.color : '#111318';
      const lw = 2.6 * pxRatio;
      const tails = item.tails || [];

      // Render bubble body + tails on an offscreen layer so translucency has ZERO inner seam
      const oc = document.createElement('canvas');
      oc.width = canvas.width;
      oc.height = canvas.height;
      const octx = oc.getContext('2d');

      const traceTail = (c2d, t) => {
        const tip = normToCanvas(t.tx, t.ty);
        const ctrl = normToCanvas(t.cx, t.cy);
        const ang = Math.atan2((ctrl.y - center.y) / Math.max(1, ry), (ctrl.x - center.x) / Math.max(1, rx));
        const spread = 0.28;
        const b1x = center.x + Math.cos(ang - spread) * rx * 0.92;
        const b1y = center.y + Math.sin(ang - spread) * ry * 0.92;
        const b2x = center.x + Math.cos(ang + spread) * rx * 0.92;
        const b2y = center.y + Math.sin(ang + spread) * ry * 0.92;
        c2d.beginPath();
        c2d.moveTo(b1x, b1y);
        c2d.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y);
        c2d.quadraticCurveTo(ctrl.x, ctrl.y, b2x, b2y);
        c2d.closePath();
      };

      octx.strokeStyle = strokeCol;
      octx.lineWidth = lw * 2;
      octx.lineJoin = 'round';
      octx.lineCap = 'round';
      for (const t of tails) { traceTail(octx, t); octx.stroke(); }
      octx.beginPath();
      octx.ellipse(center.x, center.y, rx, ry, 0, 0, Math.PI * 2);
      octx.stroke();

      octx.fillStyle = '#ffffff';
      for (const t of tails) { traceTail(octx, t); octx.fill(); }
      octx.beginPath();
      octx.ellipse(center.x, center.y, rx, ry, 0, 0, Math.PI * 2);
      octx.fill();

      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
      ctx.shadowBlur = 10 * pxRatio;
      ctx.drawImage(oc, 0, 0);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      // 4. Crisp 100% opaque wrapped dark text inside translucent white bubble
      const txt = (item.text || '').trim() || 'Wpisz tekst...';
      const fontSize = Math.max(12 * pxRatio, Math.min(24 * pxRatio, ry * 0.46));
      ctx.font = `600 ${Math.round(fontSize)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillStyle = (item.text && item.text.trim()) ? '#111318' : 'rgba(17,19,24,0.45)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const maxW = rx * 1.55;
      const words = txt.split(/\s+/);
      const lines = [];
      let curLine = '';
      for (const w of words) {
        const test = curLine ? curLine + ' ' + w : w;
        if (ctx.measureText(test).width > maxW && curLine) {
          lines.push(curLine);
          curLine = w;
        } else {
          curLine = test;
        }
      }
      if (curLine) lines.push(curLine);
      const lineH = fontSize * 1.24;
      const startY = center.y - ((lines.length - 1) * lineH) / 2;
      lines.forEach((ln, idx) => ctx.fillText(ln, center.x, startY + idx * lineH));

      // 5. Sleek interactive handles when selected in Przesuń mode
      if (tool === 'move' && item === selectedOverlay) {
        tails.forEach((t, idx) => {
          const tip = normToCanvas(t.tx, t.ty);
          const ctrl = normToCanvas(t.cx, t.cy);
          // Subtle dashed guide to curve handle
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1 * pxRatio;
          ctx.setLineDash([3 * pxRatio, 3 * pxRatio]);
          ctx.beginPath();
          ctx.moveTo(center.x, center.y);
          ctx.lineTo(ctrl.x, ctrl.y);
          ctx.lineTo(tip.x, tip.y);
          ctx.stroke();
          ctx.setLineDash([]);

          // Cyan curve handle
          ctx.fillStyle = '#06b6d4';
          ctx.strokeStyle = '#0b0c0e';
          ctx.lineWidth = 1.5 * pxRatio;
          ctx.beginPath();
          ctx.arc(ctrl.x, ctrl.y, 5.2 * pxRatio, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Gold numbered tip handle (1, 2...)
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#0b0c0e';
          ctx.lineWidth = 1.6 * pxRatio;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 7.5 * pxRatio, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#090a0c';
          ctx.font = `700 ${Math.round(9.5 * pxRatio)}px -apple-system, sans-serif`;
          ctx.fillText(String(idx + 1), tip.x, tip.y + 0.5 * pxRatio);
        });
      }
      ctx.restore();
    }

    function hitTestBubble(item, cssPt) {
      if (!item || item.type !== 'bubble') return null;
      const rect = canvas.getBoundingClientRect();
      const c = activeCrop();
      const toCss = (nx, ny) => ({
        x: ((nx - c.x) / c.w) * rect.width,
        y: ((ny - c.y) / c.h) * rect.height
      });

      const tails = item.tails || [];
      for (let i = 0; i < tails.length; i++) {
        const tp = toCss(tails[i].tx, tails[i].ty);
        if (Math.hypot(cssPt.x - tp.x, cssPt.y - tp.y) <= 12) return { part: 'tip', idx: i };
        const cp = toCss(tails[i].cx, tails[i].cy);
        if (Math.hypot(cssPt.x - cp.x, cssPt.y - cp.y) <= 11) return { part: 'ctrl', idx: i };
      }

      const center = toCss(item.x, item.y);
      const rx = (item.rx / c.w) * rect.width;
      const ry = (item.ry / c.h) * rect.height;
      const normDist = Math.pow((cssPt.x - center.x) / Math.max(1, rx), 2) + Math.pow((cssPt.y - center.y) / Math.max(1, ry), 2);
      if (normDist <= 1.05) return { part: 'body', idx: -1 };
      return null;
    }

    function updateSelectionButtons() {
      const addTailBtn = container.querySelector('#ann-add-tail');
      const remTailBtn = container.querySelector('#ann-rem-tail');
      const isBubble = (tool === 'move' && selectedOverlay && selectedOverlay.type === 'bubble');
      if (addTailBtn) addTailBtn.style.display = isBubble ? 'inline-flex' : 'none';
      if (remTailBtn) remTailBtn.style.display = (isBubble && (selectedOverlay.tails || []).length > 1) ? 'inline-flex' : 'none';
    }

    let editingBubble = null;
    const bubbleInput = container.querySelector('#ann-bubble-input');

    function openBubbleInlineEditor(item) {
      editingBubble = item;
      const stageRect = container.querySelector('.ann-stage').getBoundingClientRect();
      const cRect = canvas.getBoundingClientRect();
      const c = activeCrop();
      const cx = (cRect.left - stageRect.left) + ((item.x - c.x) / c.w) * cRect.width;
      const cy = (cRect.top - stageRect.top) + ((item.y - c.y) / c.h) * cRect.height;
      const w = Math.max(160, Math.min(340, (item.rx * 1.8 / c.w) * cRect.width));

      bubbleInput.style.width = `${w}px`;
      bubbleInput.style.left = `${cx - w / 2}px`;
      bubbleInput.style.top = `${cy - 17}px`;
      bubbleInput.value = item.text || '';
      bubbleInput.style.display = 'block';
      bubbleInput.focus();
      bubbleInput.select();
    }

    function closeBubbleInlineEditor(save = true) {
      if (!editingBubble) return;
      if (save) {
        editingBubble.text = bubbleInput.value;
        onChange && onChange();
      }
      editingBubble = null;
      bubbleInput.style.display = 'none';
      render();
    }

    bubbleInput.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); closeBubbleInlineEditor(true); }
      else if (e.key === 'Escape') { e.preventDefault(); closeBubbleInlineEditor(false); }
    });
    bubbleInput.addEventListener('blur', () => closeBubbleInlineEditor(true));

    function render() {
      if (!imgLoaded) return;
      const c = activeCrop();
      const sx = c.x * img.naturalWidth;
      const sy = c.y * img.naturalHeight;
      const sw = c.w * img.naturalWidth;
      const sh = c.h * img.naturalHeight;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

      if (layer.visible) {
        for (const it of layer.items) {
          if (it.type === 'text') drawText(it);
          else if (it.type === 'image') drawOverlayImage(it);
          else if (it.type === 'bubble') drawBubble(it);
          else drawStroke(it);
        }
        if (currentStroke) drawStroke(currentStroke);
      }

      // Draw Steady Stroke visual string ("niteczka naciągu") while drawing
      if (isDrawing && currentStroke && lazyRadiusPx > 2 && lazyPointerCss && lazyBrushCss) {
        const pPtr = cssToCanvas(lazyPointerCss.x, lazyPointerCss.y);
        const pBr = cssToCanvas(lazyBrushCss.x, lazyBrushCss.y);
        const pxRatio = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);
        ctx.save();
        ctx.strokeStyle = 'rgba(234, 179, 8, 0.8)';
        ctx.lineWidth = 1.5 * pxRatio;
        ctx.setLineDash([4 * pxRatio, 3 * pxRatio]);
        ctx.beginPath();
        ctx.moveTo(pPtr.x, pPtr.y);
        ctx.lineTo(pBr.x, pBr.y);
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = '#eab308';
        ctx.beginPath();
        ctx.arc(pBr.x, pBr.y, 3.2 * pxRatio, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw sleek Photoshop-grade interactive Crop frame (when tool === 'crop' && cropBox)
      if (tool === 'crop' && cropBox) {
        const p1 = normToCanvas(cropBox.x, cropBox.y);
        const p2 = normToCanvas(cropBox.x + cropBox.w, cropBox.y + cropBox.h);
        const bx = p1.x, by = p1.y, bw = p2.x - p1.x, bh = p2.y - p1.y;
        const pxRatio = canvas.width / Math.max(1, canvas.getBoundingClientRect().width);

        ctx.save();
        // Darken outside crop region
        ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
        ctx.fillRect(0, 0, canvas.width, by);
        ctx.fillRect(0, by + bh, canvas.width, canvas.height - (by + bh));
        ctx.fillRect(0, by, bx, bh);
        ctx.fillRect(bx + bw, by, canvas.width - (bx + bw), bh);

        // Subtle rule-of-thirds hairlines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 0.8 * pxRatio;
        ctx.beginPath();
        ctx.moveTo(bx + bw / 3, by); ctx.lineTo(bx + bw / 3, by + bh);
        ctx.moveTo(bx + (bw * 2) / 3, by); ctx.lineTo(bx + (bw * 2) / 3, by + bh);
        ctx.moveTo(bx, by + bh / 3); ctx.lineTo(bx + bw, by + bh / 3);
        ctx.moveTo(bx, by + (bh * 2) / 3); ctx.lineTo(bx + bw, by + (bh * 2) / 3);
        ctx.stroke();

        // Crisp 1px outer frame hairline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 1.1 * pxRatio;
        ctx.strokeRect(bx, by, bw, bh);

        // Sleek graphic handles: 4 L-shaped corner brackets + 4 thin edge bars
        const arm = Math.min(14 * pxRatio, bw * 0.28, bh * 0.28);
        const bar = Math.min(18 * pxRatio, bw * 0.28, bh * 0.28);
        const drawHandles = (strokeColor, width) => {
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = width;
          ctx.lineCap = 'square';
          ctx.beginPath();
          // Top-left L
          ctx.moveTo(bx, by + arm); ctx.lineTo(bx, by); ctx.lineTo(bx + arm, by);
          // Top-right L
          ctx.moveTo(bx + bw - arm, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + arm);
          // Bottom-left L
          ctx.moveTo(bx, by + bh - arm); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + arm, by + bh);
          // Bottom-right L
          ctx.moveTo(bx + bw - arm, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - arm);
          // Edge bars (N, S, W, E)
          const mx = bx + bw / 2, my = by + bh / 2;
          ctx.moveTo(mx - bar / 2, by); ctx.lineTo(mx + bar / 2, by);
          ctx.moveTo(mx - bar / 2, by + bh); ctx.lineTo(mx + bar / 2, by + bh);
          ctx.moveTo(bx, my - bar / 2); ctx.lineTo(bx, my + bar / 2);
          ctx.moveTo(bx + bw, my - bar / 2); ctx.lineTo(bx + bw, my + bar / 2);
          ctx.stroke();
        };
        // Subtle dark outline for high contrast on bright screenshots, then crisp white
        drawHandles('rgba(0, 0, 0, 0.72)', 4.2 * pxRatio);
        drawHandles('#ffffff', 2.2 * pxRatio);
        ctx.restore();
      }
    }

    function hitTestCrop(cssPt) {
      if (!cropBox) return 'new';
      const rect = canvas.getBoundingClientRect();
      const bx = cropBox.x * rect.width;
      const by = cropBox.y * rect.height;
      const bw = cropBox.w * rect.width;
      const bh = cropBox.h * rect.height;
      const hit = 11; // comfortable invisible grab zone around sleek handles
      const nearL = Math.abs(cssPt.x - bx) <= hit;
      const nearR = Math.abs(cssPt.x - (bx + bw)) <= hit;
      const nearT = Math.abs(cssPt.y - by) <= hit;
      const nearB = Math.abs(cssPt.y - (by + bh)) <= hit;
      const inX = cssPt.x >= bx - hit && cssPt.x <= bx + bw + hit;
      const inY = cssPt.y >= by - hit && cssPt.y <= by + bh + hit;

      if (nearL && nearT) return 'nw';
      if (nearR && nearT) return 'ne';
      if (nearL && nearB) return 'sw';
      if (nearR && nearB) return 'se';
      if (nearT && inX) return 'n';
      if (nearB && inX) return 's';
      if (nearL && inY) return 'w';
      if (nearR && inY) return 'e';
      if (cssPt.x > bx && cssPt.x < bx + bw && cssPt.y > by && cssPt.y < by + bh) return 'move';
      return 'new';
    }

    const CROP_CURSORS = {
      nw: 'nwse-resize', se: 'nwse-resize', ne: 'nesw-resize', sw: 'nesw-resize',
      n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize',
      move: 'move', new: 'crosshair'
    };

    function applyActiveCrop(switchToPen = true) {
      if (cropBox && cropBox.w > 0.03 && cropBox.h > 0.03) {
        const isFull = cropBox.x <= 0.002 && cropBox.y <= 0.002 && cropBox.w >= 0.996 && cropBox.h >= 0.996;
        layer.crop = isFull ? null : { x: cropBox.x, y: cropBox.y, w: cropBox.w, h: cropBox.h };
        container.querySelector('#ann-reset-crop').style.display = layer.crop ? 'inline-flex' : 'none';
        onChange && onChange();
      }
      cropBox = null;
      cropDrag = null;
      showCropUncropped = false;
      container.querySelector('#ann-apply-crop').style.display = 'none';
      if (switchToPen) {
        tool = 'pen';
        container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'pen'));
        canvas.style.cursor = 'crosshair';
      }
      updateCanvasResolution();
      render();
    }

    // --- POINTER EVENTS (REAL LAZY BRUSH / STEADY STROKE & EDITABLE CROP) ---
    canvas.addEventListener('pointerdown', e => {
      if (!imgLoaded || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      const cssPt = eventToCss(e);
      const pt = cssToNorm(cssPt.x, cssPt.y);

      if (tool === 'crop') {
        const mode = hitTestCrop(cssPt);
        if (mode === 'new') {
          cropBox = { x: pt.x, y: pt.y, w: 0, h: 0 };
        }
        cropDrag = { mode, startPt: pt, startBox: { ...cropBox } };
        isDrawing = true;
        render();
        return;
      }

      if (!layer.visible) {
        layer.visible = true;
        container.querySelector('#ann-toggle-vis').textContent = 'Warstwa: WŁ';
      }

      if (tool === 'bubble') {
        const c = activeCrop();
        const rx = Math.min(0.16, c.w * 0.16);
        const ry = Math.min(0.065, c.h * 0.08);
        const bx = Math.max(c.x + rx, Math.min(c.x + c.w - rx, pt.x));
        const by = Math.max(c.y + ry, Math.min(c.y + c.h - ry, pt.y));
        const tx = Math.max(0.02, Math.min(0.98, bx - rx * 0.95));
        const ty = Math.max(0.02, Math.min(0.98, by + ry * 2.4));
        const newBubble = {
          type: 'bubble',
          x: bx, y: by, rx, ry,
          color: color === '#090a0c' ? '#ffffff' : color,
          text: '',
          tails: [{ tx, ty, cx: (bx + tx) / 2 - rx * 0.15, cy: (by + ty) / 2 }]
        };
        layer.items.push(newBubble);
        selectedOverlay = newBubble;
        tool = 'move';
        container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'move'));
        updateSelectionButtons();
        onChange && onChange();
        render();
        setTimeout(() => openBubbleInlineEditor(newBubble), 10);
        return;
      }

      if (tool === 'text') {
        const txt = prompt('Wpisz krótką uwagę na zdjęciu:');
        if (txt && txt.trim()) {
          layer.items.push({ type: 'text', color, size: Math.max(7, brushSize), x: pt.x, y: pt.y, text: txt.trim() });
          onChange && onChange();
          render();
        }
        return;
      }

      if (tool === 'move') {
        // First check selected bubble handles (tip / curve / body) or selected image corners
        if (selectedOverlay && layer.items.includes(selectedOverlay)) {
          if (selectedOverlay.type === 'bubble') {
            const hb = hitTestBubble(selectedOverlay, cssPt);
            if (hb) {
              moveDrag = { item: selectedOverlay, mode: 'bubble-' + hb.part, tailIdx: hb.idx, startPt: pt, origBox: { x: selectedOverlay.x, y: selectedOverlay.y, tails: selectedOverlay.tails.map(t => ({ ...t })) } };
              isDrawing = true;
              updateSelectionButtons();
              render();
              return;
            }
          } else if (selectedOverlay.type === 'image') {
            const hitMode = hitTestOverlay(selectedOverlay, cssPt);
            if (hitMode) {
              moveDrag = { item: selectedOverlay, mode: hitMode, startPt: pt, origBox: { x: selectedOverlay.x, y: selectedOverlay.y, w: selectedOverlay.w, h: selectedOverlay.h } };
              isDrawing = true;
              updateSelectionButtons();
              render();
              return;
            }
          }
        }
        // Otherwise check all items top-to-bottom
        for (let i = layer.items.length - 1; i >= 0; i--) {
          const it = layer.items[i];
          if (it.type === 'bubble') {
            const hb = hitTestBubble(it, cssPt);
            if (hb) {
              selectedOverlay = it;
              moveDrag = { item: it, mode: 'bubble-' + hb.part, tailIdx: hb.idx, startPt: pt, origBox: { x: it.x, y: it.y, tails: it.tails.map(t => ({ ...t })) } };
              isDrawing = true;
              updateSelectionButtons();
              render();
              return;
            }
          }
          if (it.type === 'image') {
            const hitMode = hitTestOverlay(it, cssPt);
            if (hitMode) {
              selectedOverlay = it;
              moveDrag = { item: it, mode: hitMode, startPt: pt, origBox: { x: it.x, y: it.y, w: it.w, h: it.h } };
              isDrawing = true;
              updateSelectionButtons();
              render();
              return;
            }
          }
          if (it.type === 'text' && Math.hypot(pt.x - it.x, pt.y - it.y) < 0.08) {
            selectedOverlay = null;
            moveDrag = { item: it, mode: 'move', startPt: pt, origBox: { x: it.x, y: it.y, w: 0, h: 0 } };
            isDrawing = true;
            updateSelectionButtons();
            render();
            return;
          }
        }
        selectedOverlay = null;
        updateSelectionButtons();
        render();
        return;
      }

      if (tool === 'erase') {
        const hitRadius = 0.025;
        for (let i = layer.items.length - 1; i >= 0; i--) {
          const it = layer.items[i];
          let hit = false;
          if (it.type === 'bubble') {
            hit = !!hitTestBubble(it, cssPt);
          } else if (it.type === 'image') {
            hit = pt.x >= it.x && pt.x <= it.x + it.w && pt.y >= it.y && pt.y <= it.y + it.h;
          } else if (it.type === 'text') {
            hit = Math.hypot(pt.x - it.x, pt.y - it.y) < 0.06;
          } else if (it.points && it.points.length) {
            for (let j = 0; j < it.points.length; j++) {
              const p1 = it.points[j];
              const p2 = it.points[Math.min(it.points.length - 1, j + 1)];
              if (distPtSeg(pt.x, pt.y, p1.x, p1.y, p2.x, p2.y) < hitRadius) { hit = true; break; }
            }
          }
          if (hit) {
            layer.items.splice(i, 1);
            onChange && onChange();
            render();
            return;
          }
        }
        return;
      }

      isDrawing = true;
      lazyPointerCss = { x: cssPt.x, y: cssPt.y };
      lazyBrushCss = { x: cssPt.x, y: cssPt.y };
      const isMarker = tool === 'marker';
      const isRedact = tool === 'redact';
      currentStroke = {
        type: tool,
        color: isRedact ? '#090a0c' : color,
        size: isMarker ? Math.max(18, brushSize * 3) : (isRedact ? Math.max(20, brushSize * 3) : brushSize),
        alpha: isMarker ? 0.38 : 1,
        points: [pt]
      };
      render();
    });

    canvas.addEventListener('pointermove', e => {
      const cssPt = eventToCss(e);

      // Dynamic hover cursor for editable crop handles & overlay transform corners
      if (tool === 'crop' && !isDrawing) {
        canvas.style.cursor = CROP_CURSORS[hitTestCrop(cssPt)] || 'crosshair';
        return;
      }
      if (tool === 'move' && !isDrawing) {
        let cur = 'default';
        if (selectedOverlay && layer.items.includes(selectedOverlay)) {
          if (selectedOverlay.type === 'bubble') {
            const hb = hitTestBubble(selectedOverlay, cssPt);
            if (hb) cur = hb.part === 'body' ? 'move' : 'grab';
          } else {
            const hm = hitTestOverlay(selectedOverlay, cssPt);
            if (hm) cur = CROP_CURSORS[hm] || 'move';
          }
        }
        if (cur === 'default') {
          for (let i = layer.items.length - 1; i >= 0; i--) {
            const it = layer.items[i];
            if (it.type === 'bubble' && hitTestBubble(it, cssPt)) { cur = 'move'; break; }
            if (it.type === 'image' && hitTestOverlay(it, cssPt)) { cur = 'move'; break; }
          }
        }
        canvas.style.cursor = cur;
        return;
      }
      if (!isDrawing) return;

      if (tool === 'crop' && cropDrag && cropBox) {
        const pt = cssToNorm(cssPt.x, cssPt.y);
        const dx = pt.x - cropDrag.startPt.x;
        const dy = pt.y - cropDrag.startPt.y;
        const sb = cropDrag.startBox;
        const minS = 0.04;

        if (cropDrag.mode === 'new') {
          cropBox = {
            x: Math.min(cropDrag.startPt.x, pt.x),
            y: Math.min(cropDrag.startPt.y, pt.y),
            w: Math.abs(pt.x - cropDrag.startPt.x),
            h: Math.abs(pt.y - cropDrag.startPt.y)
          };
        } else if (cropDrag.mode === 'move') {
          cropBox = {
            x: Math.max(0, Math.min(1 - sb.w, sb.x + dx)),
            y: Math.max(0, Math.min(1 - sb.h, sb.y + dy)),
            w: sb.w,
            h: sb.h
          };
        } else {
          let x1 = sb.x, y1 = sb.y, x2 = sb.x + sb.w, y2 = sb.y + sb.h;
          if (cropDrag.mode.includes('w')) x1 = Math.max(0, Math.min(x2 - minS, sb.x + dx));
          if (cropDrag.mode.includes('e')) x2 = Math.min(1, Math.max(x1 + minS, sb.x + sb.w + dx));
          if (cropDrag.mode.includes('n')) y1 = Math.max(0, Math.min(y2 - minS, sb.y + dy));
          if (cropDrag.mode.includes('s')) y2 = Math.min(1, Math.max(y1 + minS, sb.y + sb.h + dy));
          cropBox = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
        }
        render();
        return;
      }

      if (tool === 'move' && moveDrag) {
        const pt = cssToNorm(cssPt.x, cssPt.y);
        const dx = pt.x - moveDrag.startPt.x;
        const dy = pt.y - moveDrag.startPt.y;
        const ob = moveDrag.origBox;

        if (moveDrag.mode === 'bubble-body') {
          moveDrag.item.x = ob.x + dx;
          moveDrag.item.y = ob.y + dy;
          // Move curve handle gently with body while keeping tips anchored on target bug!
          moveDrag.item.tails.forEach((t, idx) => {
            t.cx = ob.tails[idx].cx + dx * 0.5;
            t.cy = ob.tails[idx].cy + dy * 0.5;
          });
        } else if (moveDrag.mode === 'bubble-tip') {
          const t = moveDrag.item.tails[moveDrag.tailIdx];
          const ot = ob.tails[moveDrag.tailIdx];
          t.tx = Math.max(0, Math.min(1, ot.tx + dx));
          t.ty = Math.max(0, Math.min(1, ot.ty + dy));
          t.cx = ot.cx + dx * 0.45;
          t.cy = ot.cy + dy * 0.45;
        } else if (moveDrag.mode === 'bubble-ctrl') {
          const t = moveDrag.item.tails[moveDrag.tailIdx];
          const ot = ob.tails[moveDrag.tailIdx];
          t.cx = Math.max(0, Math.min(1, ot.cx + dx));
          t.cy = Math.max(0, Math.min(1, ot.cy + dy));
        } else if (moveDrag.mode === 'move') {
          moveDrag.item.x = ob.x + dx;
          moveDrag.item.y = ob.y + dy;
        } else {
          // Proportional corner scaling anchored at opposite corner
          const ratio = ob.h / Math.max(0.0001, ob.w);
          const minW = 0.04;
          let newW = ob.w;
          if (moveDrag.mode === 'se' || moveDrag.mode === 'ne') {
            newW = Math.max(minW, ob.w + dx);
          } else {
            newW = Math.max(minW, ob.w - dx);
          }
          const newH = newW * ratio;
          moveDrag.item.w = newW;
          moveDrag.item.h = newH;
          if (moveDrag.mode === 'nw' || moveDrag.mode === 'sw') {
            moveDrag.item.x = (ob.x + ob.w) - newW;
          }
          if (moveDrag.mode === 'nw' || moveDrag.mode === 'ne') {
            moveDrag.item.y = (ob.y + ob.h) - newH;
          }
        }
        render();
        return;
      }

      if (currentStroke && lazyBrushCss) {
        lazyPointerCss = { x: cssPt.x, y: cssPt.y };
        let moved = false;

        if (lazyRadiusPx <= 0) {
          lazyBrushCss = { x: cssPt.x, y: cssPt.y };
          moved = true;
        } else {
          // True LazyBrush pulled-string physics: brush only moves once pointer pulls past radius
          const dx = lazyPointerCss.x - lazyBrushCss.x;
          const dy = lazyPointerCss.y - lazyBrushCss.y;
          const dist = Math.hypot(dx, dy);
          if (dist > lazyRadiusPx) {
            const moveDist = dist - lazyRadiusPx;
            const angle = Math.atan2(dy, dx);
            lazyBrushCss.x += Math.cos(angle) * moveDist;
            lazyBrushCss.y += Math.sin(angle) * moveDist;
            moved = true;
          }
        }

        if (moved) {
          const normPt = cssToNorm(lazyBrushCss.x, lazyBrushCss.y);
          const last = currentStroke.points[currentStroke.points.length - 1];
          if (Math.hypot(normPt.x - last.x, normPt.y - last.y) > 0.0012) {
            currentStroke.points.push(normPt);
          }
        }
        render();
      }
    });

    function finishPointer() {
      if (!isDrawing) return;
      isDrawing = false;

      if (tool === 'crop' && cropDrag) {
        cropDrag = null;
        if (cropBox && (cropBox.w < 0.03 || cropBox.h < 0.03)) {
          cropBox = layer.crop ? { ...layer.crop } : { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
        }
        render();
        return;
      }

      if (tool === 'move' && moveDrag) {
        moveDrag = null;
        onChange && onChange();
        render();
        return;
      }

      if (currentStroke) {
        // Post-stroke vector beautification (RDP + Chaikin + loop smoothing)
        const strength = Math.min(1, lazyRadiusPx / 45);
        if (currentStroke.points.length >= 4 && strength > 0.05) {
          currentStroke.points = beautifyPoints(currentStroke.points, strength);
        }
        layer.items.push(currentStroke);
        currentStroke = null;
        lazyPointerCss = null;
        lazyBrushCss = null;
        onChange && onChange();
        render();
      }
    }

    canvas.addEventListener('pointerup', finishPointer);
    canvas.addEventListener('pointercancel', finishPointer);

    // Double-click on a bubble opens inline text editor directly inside the bubble
    canvas.addEventListener('dblclick', e => {
      if (!imgLoaded) return;
      const cssPt = eventToCss(e);
      for (let i = layer.items.length - 1; i >= 0; i--) {
        const it = layer.items[i];
        if (it.type === 'bubble' && hitTestBubble(it, cssPt)) {
          selectedOverlay = it;
          tool = 'move';
          container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'move'));
          updateSelectionButtons();
          render();
          openBubbleInlineEditor(it);
          return;
        }
      }
    });

    // Mouse wheel scaling in Przesuń mode (scales pasted PrintScreen or Dymek from its center)
    canvas.addEventListener('wheel', e => {
      if (tool !== 'move' || !imgLoaded) return;
      const cssPt = eventToCss(e);
      let target = (selectedOverlay && layer.items.includes(selectedOverlay)) ? selectedOverlay : null;
      if (!target) {
        for (let i = layer.items.length - 1; i >= 0; i--) {
          const it = layer.items[i];
          if (it.type === 'bubble' && hitTestBubble(it, cssPt)) { target = it; selectedOverlay = it; break; }
          if (it.type === 'image' && hitTestOverlay(it, cssPt)) { target = it; selectedOverlay = it; break; }
        }
      }
      if (!target) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.08 : 0.925;
      if (target.type === 'bubble') {
        target.rx = Math.max(0.06, Math.min(0.45, target.rx * factor));
        target.ry = Math.max(0.03, Math.min(0.28, target.ry * factor));
      } else {
        const minW = 0.04, maxW = 1.6;
        const newW = Math.max(minW, Math.min(maxW, target.w * factor));
        const scaleRatio = newW / Math.max(0.0001, target.w);
        const newH = target.h * scaleRatio;
        const cx = target.x + target.w / 2;
        const cy = target.y + target.h / 2;
        target.w = newW;
        target.h = newH;
        target.x = cx - newW / 2;
        target.y = cy - newH / 2;
      }
      onChange && onChange();
      render();
    }, { passive: false });

    // --- TOOLBAR BINDINGS ---
    container.querySelectorAll('[data-atool]').forEach(btn => {
      btn.onclick = () => {
        const nextTool = btn.dataset.atool;
        if (tool === 'crop' && nextTool !== 'crop' && cropBox) {
          applyActiveCrop(false);
        }
        tool = nextTool;
        container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b === btn));

        if (tool === 'crop') {
          showCropUncropped = true;
          cropBox = layer.crop ? { ...layer.crop } : { x: 0.08, y: 0.08, w: 0.84, h: 0.84 };
          container.querySelector('#ann-apply-crop').style.display = 'inline-flex';
        } else {
          showCropUncropped = false;
          cropBox = null;
          container.querySelector('#ann-apply-crop').style.display = 'none';
          canvas.style.cursor = tool === 'text' ? 'text' : (tool === 'move' ? 'move' : (tool === 'erase' ? 'pointer' : 'crosshair'));
        }
        updateSelectionButtons();
        updateCanvasResolution();
        render();
      };
    });

    container.querySelector('#ann-add-tail').onclick = () => {
      if (!selectedOverlay || selectedOverlay.type !== 'bubble') return;
      const b = selectedOverlay;
      const side = (b.tails.length % 2 === 0) ? -1 : 1;
      const tx = Math.max(0.02, Math.min(0.98, b.x + side * b.rx * 1.15));
      const ty = Math.max(0.02, Math.min(0.98, b.y + b.ry * 2.3));
      b.tails.push({ tx, ty, cx: (b.x + tx) / 2, cy: (b.y + ty) / 2 });
      updateSelectionButtons();
      onChange && onChange();
      render();
    };

    container.querySelector('#ann-rem-tail').onclick = () => {
      if (!selectedOverlay || selectedOverlay.type !== 'bubble' || selectedOverlay.tails.length <= 1) return;
      selectedOverlay.tails.pop();
      updateSelectionButtons();
      onChange && onChange();
      render();
    };

    container.querySelector('#ann-apply-crop').onclick = () => applyActiveCrop(true);

    container.querySelectorAll('[data-acolor]').forEach(btn => {
      btn.onclick = () => {
        color = btn.dataset.acolor;
        container.querySelectorAll('[data-acolor]').forEach(b => {
          b.style.borderColor = b === btn ? '#fff' : 'var(--border-strong)';
        });
        if (tool === 'move' && selectedOverlay && selectedOverlay.type === 'bubble') {
          selectedOverlay.color = color === '#090a0c' ? '#ffffff' : color;
          onChange && onChange();
          render();
        }
      };
    });

    container.querySelector('#ann-size').oninput = e => { brushSize = Number(e.target.value); };
    container.querySelector('#ann-smooth').oninput = e => {
      lazyRadiusPx = Number(e.target.value);
      container.querySelector('#ann-smooth-val').textContent = `${lazyRadiusPx}px`;
    };
    container.querySelector('#ann-reset-tools').onclick = () => {
      if (tool === 'crop' && cropBox) applyActiveCrop(false);
      tool = 'pen';
      color = '#ef4444';
      brushSize = 6;
      lazyRadiusPx = 10;
      showCropUncropped = false;
      cropBox = null;
      cropDrag = null;
      container.querySelector('#ann-apply-crop').style.display = 'none';
      container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'pen'));
      container.querySelectorAll('[data-acolor]').forEach(b => {
        b.style.borderColor = b.dataset.acolor === color ? '#fff' : 'var(--border-strong)';
      });
      container.querySelector('#ann-size').value = brushSize;
      container.querySelector('#ann-smooth').value = lazyRadiusPx;
      container.querySelector('#ann-smooth-val').textContent = `${lazyRadiusPx}px`;
      canvas.style.cursor = 'crosshair';
      updateCanvasResolution();
      render();
    };

    container.querySelector('#ann-toggle-vis').onclick = e => {
      layer.visible = !layer.visible;
      e.target.textContent = layer.visible ? 'Warstwa: WŁ' : 'Oryginał (ukryta)';
      updateCanvasResolution();
      render();
      onChange && onChange();
    };

    container.querySelector('#ann-reset-crop').onclick = () => {
      layer.crop = null;
      cropBox = null;
      cropDrag = null;
      showCropUncropped = false;
      container.querySelector('#ann-reset-crop').style.display = 'none';
      container.querySelector('#ann-apply-crop').style.display = 'none';
      if (tool === 'crop') {
        tool = 'pen';
        container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'pen'));
        canvas.style.cursor = 'crosshair';
      }
      updateCanvasResolution();
      render();
      onChange && onChange();
    };

    function undo() {
      if (layer.items.length > 0) {
        layer.items.pop();
        render();
        onChange && onChange();
      }
    }
    container.querySelector('#ann-undo').onclick = undo;

    container.querySelector('#ann-clear').onclick = () => {
      if (!layer.items.length && !layer.crop) return;
      if (!confirm('Usunąć całą warstwę uwag z tego zdjęcia? (Oryginał pozostaje nietknięty)')) return;
      layer.items = [];
      layer.crop = null;
      container.querySelector('#ann-reset-crop').style.display = 'none';
      updateCanvasResolution();
      render();
      onChange && onChange();
    };

    container.querySelector('#ann-save').onclick = () => {
      onSaveData && onSaveData();
    };

    container.querySelector('#ann-export').onclick = () => {
      try {
        const url = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = url;
        a.download = 'adnotacja-' + filename.replace(/\.[^.]+$/, '') + '.png';
        a.click();
      } catch (err) {
        alert('Eksport PNG w trybie file:/// wymaga kliknięcia u góry „Podłącz folder” (wtedy przeglądarka pozwala zapisać spłaszczony PNG). Warstwa w data.js zapisuje się zawsze!');
      }
    };

    if (onNavPrev && container.querySelector('#lb-prev')) container.querySelector('#lb-prev').onclick = onNavPrev;
    if (onNavNext && container.querySelector('#lb-next')) container.querySelector('#lb-next').onclick = onNavNext;

    const onKey = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'Enter' && tool === 'crop' && cropBox) {
        e.preventDefault();
        applyActiveCrop(true);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && tool === 'move' && selectedOverlay) {
        const idx = layer.items.indexOf(selectedOverlay);
        if (idx !== -1) {
          e.preventDefault();
          layer.items.splice(idx, 1);
          selectedOverlay = null;
          onChange && onChange();
          render();
        }
      }
    };
    window.addEventListener('keydown', onKey);

    // Ctrl+V inside photo editor: paste PrintScreen directly onto the non-destructive annotation layer
    const onPaste = e => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const it of items) {
        if (it.type && it.type.startsWith('image/')) {
          e.preventDefault();
          e.stopPropagation();
          const blob = it.getAsFile();
          if (!blob) return;
          const reader = new FileReader();
          reader.onload = () => {
            const tempImg = new Image();
            tempImg.onload = () => {
              // Keep 100% original 1:1 sharpness from clipboard PrintScreen
              const dataUrl = reader.result;
              const c = activeCrop();
              const baseAspect = (img.naturalWidth * c.w) / Math.max(1, img.naturalHeight * c.h);
              const pasteAspect = tempImg.naturalWidth / Math.max(1, tempImg.naturalHeight);
              const w = Math.min(0.45, c.w * 0.42);
              const h = Math.min(0.6, (w / pasteAspect) * baseAspect * (c.h / c.w));
              const x = c.x + (c.w - w) / 2;
              const y = c.y + (c.h - h) / 2;

              if (!layer.visible) {
                layer.visible = true;
                container.querySelector('#ann-toggle-vis').textContent = 'Warstwa: WŁ';
              }
              const pastedItem = { type: 'image', dataUrl, x, y, w, h };
              layer.items.push(pastedItem);
              selectedOverlay = pastedItem;
              // Switch to Przesuń so user can immediately position & scale the pasted PrintScreen
              if (tool === 'crop' && cropBox) applyActiveCrop(false);
              tool = 'move';
              container.querySelectorAll('[data-atool]').forEach(b => b.classList.toggle('active', b.dataset.atool === 'move'));
              canvas.style.cursor = 'move';
              onChange && onChange();
              render();
            };
            tempImg.src = reader.result;
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
    };
    window.addEventListener('paste', onPaste);

    img.onload = () => {
      imgLoaded = true;
      updateCanvasResolution();
      render();
    };
    img.src = imgSrc;

    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('paste', onPaste);
    };
  }

  window.NTAnnotator = { mountShotAnnotator };
})();
