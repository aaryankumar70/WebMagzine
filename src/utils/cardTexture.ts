import * as THREE from 'three';
import type { DesignEntry, PreviewMotif } from '../types/design';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadCachedImage(src: string): Promise<HTMLImageElement> {
  let cached = imageCache.get(src);
  if (!cached) {
    cached = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
    imageCache.set(src, cached);
  }
  return cached;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const imgRatio = img.naturalWidth / Math.max(img.naturalHeight, 1);
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) * 0.5;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) * 0.5;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

const MOTIF_IMAGES: Partial<Record<PreviewMotif, string>> = {
  'liquid-split': '/assets/lando-front.jpg',
  'flythrough-grid': '/assets/editorial-arch.jpg',
  'physics-crosses': '/assets/editorial-object.jpg',
  'particle-bear': '/assets/editorial-object.jpg',
  'genie-cards': '/assets/editorial-coastal.jpg',
  'product-can': '/assets/editorial-botanical.jpg',
  'clip-mask': '/assets/metalab-chrome.jpg',
  'agentic-cursors': '/assets/sahir-portrait.jpg',
  'hyperspace-rings': '/assets/editorial-coastal.jpg',
  'cylinder-arc': '/assets/editorial-arch.jpg',
  'action-spiral': '/assets/spiral-installation.jpg',
  'dynamic-hand': '/assets/editorial-botanical.jpg',
  'infinite-gallery': '/assets/gems-aomu.jpg',
  'zero-gravity': '/assets/zero-gravity-figure.png',
  'environment-3d': '/assets/editorial-object.jpg',
  'ink-paper': '/assets/parchment-grain.jpg',
  'endless-road': '/assets/via-solis-lamp.jpg',
};

function drawArtworkScene(
  ctx: CanvasRenderingContext2D,
  design: DesignEntry,
  w: number,
  artH: number,
  loadedMain?: HTMLImageElement,
  loadedAlt?: HTMLImageElement,
  loadedThird?: HTMLImageElement,
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, artH);
  ctx.clip();

  switch (design.previewMotif) {
    case 'liquid-split': {
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
      } else {
        ctx.fillStyle = '#e7e4dc';
        ctx.fillRect(0, 0, w, artH);
      }
      if (loadedAlt) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(w * 0.49, artH * 0.14);
        ctx.bezierCurveTo(w * 0.72, artH * 0.08, w * 0.79, artH * 0.44, w * 0.69, artH * 0.76);
        ctx.bezierCurveTo(w * 0.58, artH * 0.94, w * 0.39, artH * 0.74, w * 0.46, artH * 0.48);
        ctx.bezierCurveTo(w * 0.52, artH * 0.34, w * 0.41, artH * 0.22, w * 0.49, artH * 0.14);
        ctx.closePath();
        ctx.clip();
        drawImageCover(ctx, loadedAlt, 0, 0, w, artH);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      break;
    }

    case 'flythrough-grid': {
      const grad = ctx.createLinearGradient(0, 0, 0, artH);
      grad.addColorStop(0, '#040a26');
      grad.addColorStop(0.5, '#173ea6');
      grad.addColorStop(1, '#581c87');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, artH);

      if (loadedMain) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.22)';
      ctx.lineWidth = 1.5;
      const vx = w * 0.5;
      const vy = artH * 0.08;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(vx + i * 24, vy);
        ctx.lineTo(vx + i * 195, artH);
        ctx.stroke();
      }
      for (let r = 1; r <= 7; r++) {
        const y = vy + Math.pow(r / 7, 1.9) * (artH - vy);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      const slabs = [
        { x: 0.28, y: 0.2, sw: 0.44, sh: 0.17, title: 'NOVA OS // CORE' },
        { x: 0.21, y: 0.43, sw: 0.58, sh: 0.2, title: 'AGENTIC COMMERCE' },
        { x: 0.14, y: 0.69, sw: 0.72, sh: 0.22, title: 'SPATIAL CHECKOUT' },
      ];
      for (const s of slabs) {
        ctx.fillStyle = 'rgba(10, 18, 45, 0.72)';
        roundRectPath(ctx, w * s.x, artH * s.y, w * s.sw, artH * s.sh, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(191, 219, 254, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '600 21px "Space Grotesk", sans-serif';
        ctx.fillText(s.title, w * s.x + 24, artH * s.y + 42);
      }
      break;
    }

    case 'physics-crosses': {
      const studio = ctx.createLinearGradient(0, 0, w, artH);
      studio.addColorStop(0, '#eaeae7');
      studio.addColorStop(1, '#d8d8d4');
      ctx.fillStyle = studio;
      ctx.fillRect(0, 0, w, artH);

      if (loadedMain) {
        ctx.save();
        roundRectPath(ctx, 48, 48, w - 96, artH - 96, 22);
        ctx.clip();
        drawImageCover(ctx, loadedMain, 48, 48, w - 96, artH - 96);
        ctx.restore();
      }
      // Subtle agency editorial typography overlay
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      roundRectPath(ctx, 68, 68, 250, 42, 21);
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText('KINETIC // 3D STUDIO', 92, 94);
      break;
    }

    case 'particle-bear': {
      const bg = ctx.createRadialGradient(w * 0.5, artH * 0.45, 20, w * 0.5, artH * 0.5, w * 0.65);
      bg.addColorStop(0, '#202a38');
      bg.addColorStop(0.55, '#0e131c');
      bg.addColorStop(1, '#07090e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, artH);

      if (loadedMain) {
        ctx.save();
        ctx.globalAlpha = 0.35;
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
        ctx.restore();
      }

      // Luminous hardware particle dispersion overlay
      for (let i = 0; i < 2200; i++) {
        const a = i * 2.39996;
        const rad = Math.sqrt((i % 500) / 500);
        const cx = w * 0.48 + Math.cos(a) * rad * 135;
        const cy = artH * 0.48 + Math.sin(a) * rad * 135;
        const drift = cx > w * 0.48 ? ((cx - w * 0.48) / 135) * 180 * ((i % 7) / 6) : 0;
        ctx.fillStyle = `rgba(186, 230, 253, ${drift > 20 ? 0.45 : 0.85})`;
        ctx.fillRect(cx + drift, cy, 2, 2);
      }

      ctx.fillStyle = '#e0f2fe';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText('AETHER—01 // CRYO ACOUSTIC CORE', 48, 72);
      break;
    }

    case 'genie-cards': {
      ctx.fillStyle = '#0c0c0e';
      ctx.fillRect(0, 0, w, artH);
      const left = w * 0.16;
      const right = w * 0.84;
      const top = artH * 0.08;
      const bot = artH * 0.92;
      const pinch = w * 0.11;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(right, top);
      ctx.bezierCurveTo(right - pinch, artH * 0.42, right - pinch, artH * 0.72, right - pinch * 0.4, bot);
      ctx.lineTo(left + pinch * 0.4, bot);
      ctx.bezierCurveTo(left + pinch, artH * 0.72, left + pinch, artH * 0.42, left, top);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#f2f1ec';
      ctx.fillRect(left, top, right - left, bot - top);
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, left + 26, top + 24, right - left - 52, (bot - top) * 0.65);
      }
      ctx.fillStyle = '#111111';
      ctx.font = '600 42px "Instrument Serif", Georgia, serif';
      ctx.fillText('Three Hundred // Editorial', left + 36, bot - 48);
      ctx.restore();
      break;
    }

    case 'product-can': {
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
      } else {
        ctx.fillStyle = '#95c96f';
        ctx.fillRect(0, 0, w, artH);
      }
      ctx.save();
      ctx.translate(w * 0.5, artH * 0.5);
      ctx.rotate(0.18);
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 20;
      const canGrad = ctx.createLinearGradient(-84, 0, 84, 0);
      canGrad.addColorStop(0, '#0f5132');
      canGrad.addColorStop(0.32, '#f8faf2');
      canGrad.addColorStop(0.65, '#bbf7d0');
      canGrad.addColorStop(1, '#14532d');
      ctx.fillStyle = canGrad;
      roundRectPath(ctx, -84, -152, 168, 304, 18);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      roundRectPath(ctx, -76, -162, 152, 22, 10);
      ctx.fill();
      ctx.fillStyle = '#111111';
      ctx.font = '700 40px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MANA', 0, 12);
      ctx.restore();
      break;
    }

    case 'hyperspace-rings': {
      ctx.fillStyle = '#f8f8fa';
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        ctx.save();
        ctx.globalAlpha = 0.25;
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
        ctx.restore();
      }
      const cx = w * 0.5;
      const cy = artH * 0.5;
      const cols = ['#111111', '#2563eb', '#f97316', '#059669', '#ec4899', '#e5e7eb'];
      for (let ring = 4; ring >= 1; ring--) {
        const rIn = ring * 50;
        const rOut = rIn + 46;
        for (let s = 0; s < 14; s++) {
          const a0 = (s / 14) * Math.PI * 2 + ring * 0.2;
          const a1 = ((s + 0.84) / 14) * Math.PI * 2 + ring * 0.2;
          ctx.fillStyle = cols[(s + ring) % cols.length];
          ctx.beginPath();
          ctx.arc(cx, cy, rOut, a0, a1);
          ctx.arc(cx, cy, rIn, a1, a0, true);
          ctx.closePath();
          ctx.fill();
        }
      }
      const orb = ctx.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, 26);
      orb.addColorStop(0, '#fef08a');
      orb.addColorStop(1, '#ca8a04');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'clip-mask': {
      ctx.fillStyle = '#f5f4f0';
      ctx.fillRect(0, 0, w, artH);
      const mw = 210;
      const mh = artH * 0.72;
      const mx = w * 0.5 - mw * 0.5;
      const my = artH * 0.5 - mh * 0.5;
      ctx.save();
      roundRectPath(ctx, mx, my, mw, mh, 18);
      ctx.clip();
      ctx.fillStyle = '#080910';
      ctx.fillRect(mx, my, mw, mh);
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
      }
      ctx.restore();
      ctx.fillStyle = '#111111';
      ctx.font = '600 42px "Space Grotesk", sans-serif';
      ctx.fillText('We', w * 0.16, artH * 0.44);
      ctx.fillText('Make', w * 0.65, artH * 0.44);
      ctx.font = 'italic 46px "Instrument Serif", Georgia, serif';
      ctx.fillText('Interfaces', w * 0.64, artH * 0.56);
      break;
    }

    case 'cylinder-arc': {
      ctx.fillStyle = '#f7f7f5';
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        ctx.save();
        roundRectPath(ctx, 40, 40, w - 80, artH - 80, 22);
        ctx.clip();
        drawImageCover(ctx, loadedMain, 40, 40, w - 80, artH - 80);
        ctx.restore();
      }
      break;
    }

    case 'agentic-cursors': {
      ctx.fillStyle = '#090a0f';
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawImageCover(ctx, loadedMain, w * 0.44, artH * 0.14, w * 0.46, artH * 0.72);
        ctx.restore();
      }
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.08, artH * 0.22, w * 0.34, artH * 0.22);
      ctx.fillStyle = '#ef4444';
      ctx.font = '700 38px "Space Grotesk", sans-serif';
      ctx.fillText('PORTFOLIO', w * 0.1, artH * 0.36);

      ctx.strokeStyle = '#38bdf8';
      ctx.strokeRect(w * 0.44, artH * 0.14, w * 0.46, artH * 0.72);
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText('AGENT // LAYOUT-BOT', w * 0.46, artH * 0.22);
      break;
    }

    case 'action-spiral': {
      const grad = ctx.createLinearGradient(0, 0, w, artH);
      grad.addColorStop(0, '#070a10');
      grad.addColorStop(0.55, '#13212d');
      grad.addColorStop(1, '#1e1326');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        ctx.save();
        ctx.globalAlpha = 0.25;
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
        ctx.restore();
      }
      // Central crystalline spine + spiraling frosted glass cards
      const spineGrad = ctx.createLinearGradient(w * 0.5 - 30, 0, w * 0.5 + 30, 0);
      spineGrad.addColorStop(0, 'rgba(165, 243, 252, 0.08)');
      spineGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.72)');
      spineGrad.addColorStop(1, 'rgba(244, 114, 182, 0.12)');
      ctx.fillStyle = spineGrad;
      roundRectPath(ctx, w * 0.5 - 26, 18, 52, artH - 36, 26);
      ctx.fill();

      const helixCards = [
        { x: 0.16, y: 0.16, cw: 0.28, ch: 0.24, title: 'GEARS / XBOX' },
        { x: 0.56, y: 0.34, cw: 0.3, ch: 0.26, title: 'FRONTIER WITHIN' },
        { x: 0.18, y: 0.62, cw: 0.29, ch: 0.24, title: 'GOOGLE RACER' },
      ];
      for (const hc of helixCards) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        roundRectPath(ctx, w * hc.x, artH * hc.y, w * hc.cw, artH * hc.ch, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(165, 243, 252, 0.55)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '600 19px "Space Grotesk", sans-serif';
        ctx.fillText(hc.title, w * hc.x + 22, artH * hc.y + 42);
      }
      break;
    }

    case 'dynamic-hand': {
      const grad = ctx.createRadialGradient(w * 0.5, artH * 0.42, 16, w * 0.5, artH * 0.5, w * 0.72);
      grad.addColorStop(0, '#ecfdf5');
      grad.addColorStop(0.38, '#86efac');
      grad.addColorStop(0.76, '#145345');
      grad.addColorStop(1, '#062822');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, artH);
      ctx.fillStyle = '#065f46';
      ctx.font = 'italic 118px "Instrument Serif", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('JOB', w * 0.5, artH * 0.56);
      ctx.textAlign = 'left';
      // Shattered crimson shard pill accent
      ctx.fillStyle = 'rgba(127, 29, 29, 0.88)';
      roundRectPath(ctx, w * 0.08, artH * 0.14, 210, 44, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText('3D SCULPTED HAND', w * 0.105, artH * 0.14 + 27);
      break;
    }

    case 'infinite-gallery': {
      ctx.fillStyle = '#090a0c';
      ctx.fillRect(0, 0, w, artH);
      const cols = 3;
      const rows = 2;
      const pad = 6;
      const tileW = (w - pad * (cols + 1)) / cols;
      const tileH = (artH - pad * (rows + 1)) / rows;
      const tiles = ['#1c1d22', '#facc15', '#2e1065', '#064e3b', '#1e293b', '#111216'];
      const labels = ['UNT ARCH', 'LUXURY DIGEST', 'AOMU', 'GOODWISH', 'BOPA', 'OSLO TENNIS'];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const tx = pad + c * (tileW + pad);
          const ty = pad + r * (tileH + pad);
          ctx.save();
          roundRectPath(ctx, tx, ty, tileW, tileH, 8);
          ctx.clip();
          ctx.fillStyle = tiles[idx];
          ctx.fillRect(tx, ty, tileW, tileH);
          if (loadedMain && idx === 2) {
            drawImageCover(ctx, loadedMain, tx, ty, tileW, tileH);
          }
          ctx.fillStyle = idx === 1 ? '#09090b' : '#ffffff';
          ctx.font = '600 16px "Space Grotesk", sans-serif';
          ctx.fillText(labels[idx], tx + 16, ty + tileH - 18);
          ctx.restore();
        }
      }
      break;
    }

    case 'zero-gravity': {
      const bg = ctx.createRadialGradient(w * 0.5, artH * 0.45, 20, w * 0.5, artH * 0.5, w * 0.65);
      bg.addColorStop(0, '#ffffff');
      bg.addColorStop(1, '#deded8');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        const figH = artH * 0.86;
        const figW = (loadedMain.naturalWidth / Math.max(loadedMain.naturalHeight, 1)) * figH;
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 18;
        ctx.drawImage(loadedMain, w * 0.5 - figW * 0.5, artH * 0.06, figW, figH);
        ctx.restore();
      }
      const floatPanels = [
        { x: 0.08, y: 0.18, pw: 0.21, ph: 0.28, bg: '#111111', lbl: 'WORLDS 26' },
        { x: 0.71, y: 0.22, pw: 0.21, ph: 0.32, bg: '#dc2626', lbl: 'POPCORN' },
        { x: 0.73, y: 0.62, pw: 0.18, ph: 0.24, bg: '#2563eb', lbl: 'UBISOFT' },
      ];
      for (const fp of floatPanels) {
        ctx.fillStyle = fp.bg;
        roundRectPath(ctx, w * fp.x, artH * fp.y, w * fp.pw, artH * fp.ph, 14);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 18px "Space Grotesk", sans-serif';
        ctx.fillText(fp.lbl, w * fp.x + 18, artH * fp.y + 38);
      }
      break;
    }

    case 'environment-3d': {
      ctx.fillStyle = '#07080c';
      ctx.fillRect(0, 0, w, artH);
      // Isometric wireframe topography + crimson beacons
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + i * 58, 40);
        ctx.lineTo(w * 0.5 + i * 115, artH - 20);
        ctx.stroke();
      }
      for (let r = 0; r < 6; r++) {
        const y = 70 + r * 85;
        ctx.beginPath();
        ctx.moveTo(60, y);
        ctx.lineTo(w - 60, y);
        ctx.stroke();
      }
      // Red wireframe highlight box + K8 label
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      roundRectPath(ctx, w * 0.36, artH * 0.3, w * 0.28, artH * 0.34, 10);
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.font = '700 22px "JetBrains Mono", monospace';
      ctx.fillText('MECHA // K8', w * 0.39, artH * 0.25);
      break;
    }

    case 'ink-paper': {
      // Matte worktable frame + multi-sheet stacked cotton & parchment paper broadsheet
      ctx.fillStyle = '#1c1712';
      ctx.fillRect(0, 0, w, artH);

      // Angled sub-sheet peeking underneath
      ctx.save();
      ctx.translate(w * 0.5, artH * 0.5);
      ctx.rotate(-0.012);
      ctx.fillStyle = '#dfd0b3';
      ctx.fillRect(-w * 0.46, -artH * 0.44, w * 0.92, artH * 0.88);
      ctx.restore();

      // Primary jagged torn sheet
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(32, 22);
      for (let tx = 56; tx <= w - 36; tx += 22) {
        ctx.lineTo(tx, 20 + Math.sin(tx * 0.25) * 4.5 + Math.cos(tx * 0.6) * 2);
      }
      ctx.lineTo(w - 32, 24);
      ctx.lineTo(w - 32, artH - 22);
      for (let tx = w - 56; tx >= 36; tx -= 22) {
        ctx.lineTo(tx, artH - 20 + Math.cos(tx * 0.22) * 4.5 + Math.sin(tx * 0.7) * 2);
      }
      ctx.lineTo(32, artH - 24);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = 0.46;
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
        ctx.restore();
      }

      // Subtle center press fold crease highlight + shadow
      const foldGrad = ctx.createLinearGradient(w * 0.49, 0, w * 0.51, 0);
      foldGrad.addColorStop(0, 'rgba(255,255,255,0)');
      foldGrad.addColorStop(0.45, 'rgba(255,255,255,0.42)');
      foldGrad.addColorStop(0.55, 'rgba(72,52,28,0.12)');
      foldGrad.addColorStop(1, 'rgba(72,52,28,0)');
      ctx.fillStyle = foldGrad;
      ctx.fillRect(w * 0.49, 0, w * 0.02, artH);

      // Right stacked cotton specimen swatch card with masking tape + printed ink brush stroke
      ctx.save();
      ctx.translate(w * 0.75, artH * 0.5);
      ctx.rotate(0.035);
      ctx.shadowColor = 'rgba(24, 16, 8, 0.24)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
      ctx.fillStyle = '#f7f1e3';
      ctx.beginPath();
      ctx.moveTo(-148, -162);
      ctx.lineTo(148, -162);
      ctx.lineTo(148, 150);
      for (let sx = 132; sx >= -148; sx -= 18) {
        ctx.lineTo(sx, 152 + Math.sin(sx * 0.35) * 4);
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(74, 55, 35, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Translucent masking tape strip
      ctx.fillStyle = 'rgba(214, 194, 152, 0.82)';
      ctx.fillRect(-52, -174, 104, 24);

      ctx.fillStyle = '#8d261a';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.fillText('SHEET 01 // RAG 300', -120, -112);
      ctx.fillStyle = '#1c1611';
      ctx.font = '32px "IM Fell English", Georgia, serif';
      ctx.fillText('Cold-Pressed Cotton', -120, -64);

      // Ink brushstroke box
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-120, -24, 240, 74);
      ctx.strokeStyle = '#1c1611';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-102, 24);
      ctx.bezierCurveTo(-54, -4, -12, 34, 26, 8);
      ctx.bezierCurveTo(58, -12, 82, 24, 102, 10);
      ctx.stroke();

      ctx.fillStyle = '#6d563c';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText('300 GSM · FOUR-EDGE TEAR', -120, 102);
      ctx.restore();

      // Organic torn cotton paper crumbs casting natural contact shadows
      const crumbSeeds: Array<[number, number, number, string]> = [
        [w * 0.5, artH * 0.18, 12, '#faf5ea'],
        [w * 0.54, artH * 0.25, 8, '#e5d5b4'],
        [w * 0.53, artH * 0.82, 11, '#f2e6ce'],
        [w * 0.91, artH * 0.86, 10, '#faf5ea'],
        [w * 0.14, artH * 0.86, 9, '#e5d5b4'],
      ];
      for (const [cx, cy, cr, col] of crumbSeeds) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(cx * 0.03);
        ctx.shadowColor = 'rgba(28, 20, 10, 0.24)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2.5;
        ctx.fillStyle = col;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const rr = cr * (i % 2 === 0 ? 1.05 : 0.72);
          if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Crisp left display copy with printed ink circle & dry scribble underline
      ctx.fillStyle = '#1c1611';
      ctx.font = '72px "IM Fell English", Georgia, serif';
      ctx.fillText('Torn Rag', 96, artH * 0.36);
      ctx.fillStyle = '#8d261a';
      ctx.font = 'italic 68px "IM Fell English", Georgia, serif';
      ctx.fillText('& Ink Paper', 96, artH * 0.51);

      ctx.strokeStyle = '#8d261a';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.ellipse(230, artH * 0.48, 152, 48, -0.04, 0, Math.PI * 1.92);
      ctx.stroke();

      ctx.strokeStyle = '#1c1611';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(96, artH * 0.62);
      ctx.bezierCurveTo(185, artH * 0.58, 255, artH * 0.66, 395, artH * 0.6);
      ctx.stroke();

      // Archival stamp seal
      ctx.strokeStyle = '#8d261a';
      ctx.lineWidth = 2.8;
      ctx.strokeRect(96, artH * 0.73, 148, 40);
      ctx.fillStyle = '#8d261a';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.fillText('FOLIO № 16', 112, artH * 0.73 + 26);
      ctx.restore();
      break;
    }

    case 'endless-road': {
      // Sunset-dusk terracotta sky & glowing golden sun horizon
      const sky = ctx.createLinearGradient(0, 0, 0, artH);
      sky.addColorStop(0, '#16100d');
      sky.addColorStop(0.26, '#5c3625');
      sky.addColorStop(0.45, '#bd7850');
      sky.addColorStop(0.56, '#2f1f17');
      sky.addColorStop(1, '#100b08');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, artH);

      const sunGlow = ctx.createRadialGradient(w * 0.5, artH * 0.44, 14, w * 0.5, artH * 0.44, 290);
      sunGlow.addColorStop(0, 'rgba(255, 234, 198, 0.85)');
      sunGlow.addColorStop(0.35, 'rgba(232, 166, 108, 0.42)');
      sunGlow.addColorStop(1, 'rgba(232, 166, 108, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, w, artH);

      // Honed basalt stone promenade + brushed brass curbs + receding slab joints
      const vpX = w * 0.5;
      const vpY = artH * 0.45;
      const roadGrad = ctx.createLinearGradient(0, vpY, 0, artH);
      roadGrad.addColorStop(0, '#6e452e');
      roadGrad.addColorStop(0.35, '#2b1e18');
      roadGrad.addColorStop(1, '#100b08');
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(vpX - 54, vpY);
      ctx.lineTo(vpX + 54, vpY);
      ctx.lineTo(vpX + 350, artH);
      ctx.lineTo(vpX - 350, artH);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(232, 198, 145, 0.25)';
      ctx.lineWidth = 1.5;
      for (const frac of [0.16, 0.34, 0.56, 0.82]) {
        const y = vpY + (artH - vpY) * frac;
        const hw = 54 + (350 - 54) * frac;
        ctx.beginPath();
        ctx.moveTo(vpX - hw, y);
        ctx.lineTo(vpX + hw, y);
        ctx.stroke();
      }

      ctx.strokeStyle = '#e4be84';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(vpX - 54, vpY);
      ctx.lineTo(vpX - 350, artH);
      ctx.stroke();

      ctx.strokeStyle = '#d69f70';
      ctx.beginPath();
      ctx.moveTo(vpX + 54, vpY);
      ctx.lineTo(vpX + 350, artH);
      ctx.stroke();

      ctx.fillStyle = '#e8c691';
      for (const [dy, dh, dw] of [
        [vpY + 26, 20, 4],
        [vpY + 72, 32, 6],
        [vpY + 136, 48, 8],
        [vpY + 220, 68, 10],
      ]) {
        ctx.fillRect(vpX - dw * 0.5, dy, dw, dh);
      }

      // Flanking Left & Right Grounded Roadside Hoardings / Billboard Banners
      const hoardings = [
        { x: 44, y: artH * 0.34, pw: 344, ph: 190, accent: '#f0c78e', block: '№ 02 · WEST', house: 'SOLIS ATELIER', title: 'Travertine Arch Lamp', price: '$540', withImg: true },
        { x: w - 388, y: artH * 0.36, pw: 344, ph: 186, accent: '#c9885b', block: '№ 02 · EAST', house: 'KURO APOTHECARY', title: 'Hinoki & Amber Flacon', price: '$215', withImg: false },
      ];
      for (const h of hoardings) {
        ctx.save();
        // Twin steel/bronze support pylons + grounded base plinth
        const pLeft = h.x + h.pw * 0.24;
        const pRight = h.x + h.pw * 0.76;
        const pylonBot = h.y + h.ph + 78;
        ctx.fillStyle = '#2a1d14';
        ctx.fillRect(pLeft - 5, h.y + h.ph, 10, 78);
        ctx.fillRect(pRight - 5, h.y + h.ph, 10, 78);
        ctx.fillRect(pLeft, h.y + h.ph + 20, pRight - pLeft, 4);
        ctx.fillStyle = '#18110c';
        ctx.fillRect(h.x + h.pw * 0.16, pylonBot - 8, h.pw * 0.68, 10);

        // Overhead spotlight arms
        ctx.fillStyle = h.accent;
        for (const lx of [0.22, 0.5, 0.78]) {
          ctx.fillRect(h.x + h.pw * lx - 14, h.y - 10, 28, 4);
        }

        // Sharp widescreen hoarding poster frame
        ctx.shadowColor = 'rgba(6,3,1,0.78)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#140e0a';
        ctx.fillRect(h.x, h.y, h.pw, h.ph);
        ctx.strokeStyle = 'rgba(228, 190, 132, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(h.x, h.y, h.pw, h.ph);

        ctx.save();
        ctx.beginPath();
        ctx.rect(h.x + 2, h.y + 2, h.pw - 4, h.ph - 4);
        ctx.clip();
        if (h.withImg && loadedMain) {
          drawImageCover(ctx, loadedMain, h.x, h.y, h.pw, h.ph);
        } else if (!h.withImg && loadedAlt) {
          drawImageCover(ctx, loadedAlt, h.x, h.y, h.pw, h.ph);
        }
        const scrim = ctx.createLinearGradient(0, h.y, 0, h.y + h.ph);
        scrim.addColorStop(0, 'rgba(16,11,8,0.62)');
        scrim.addColorStop(0.45, 'rgba(16,11,8,0.12)');
        scrim.addColorStop(1, 'rgba(14,9,6,0.9)');
        ctx.fillStyle = scrim;
        ctx.fillRect(h.x, h.y, h.pw, h.ph);
        ctx.restore();

        // Top glowing brass strip
        ctx.fillStyle = h.accent;
        ctx.fillRect(h.x, h.y, h.pw, 4);

        // Billboard campaign typography
        ctx.fillStyle = '#f5dfba';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText(h.block, h.x + 14, h.y + 26);
        ctx.fillStyle = '#fbf4e9';
        ctx.textAlign = 'right';
        ctx.fillText(h.price, h.x + h.pw - 14, h.y + 26);
        ctx.textAlign = 'left';

        ctx.fillStyle = '#e4be84';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(h.house, h.x + 14, h.y + h.ph - 42);
        ctx.fillStyle = '#fbf5ea';
        ctx.font = '400 28px "Instrument Serif", Georgia, serif';
        ctx.fillText(h.title, h.x + 14, h.y + h.ph - 15);
        ctx.restore();
      }

      // Header badge above sunset horizon
      ctx.fillStyle = '#ecd0a0';
      ctx.font = '700 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('VIA SOLIS NO. 17 · GOLDEN HOUR', w * 0.5, 58);
      ctx.fillStyle = '#fbf5ea';
      ctx.font = 'italic 54px "Instrument Serif", Georgia, serif';
      ctx.fillText('Endless Promenade', w * 0.5, 118);
      ctx.textAlign = 'left';

      // Ground shadow + wet taillight reflections + GT coupe centered on highway
      if (loadedThird) {
        const carW = 240;
        const carH = Math.round(carW * (loadedThird.naturalHeight / Math.max(1, loadedThird.naturalWidth)));
        const carX = w * 0.5 - carW * 0.5;
        const carY = artH - 18 - carH;

        for (const side of [-0.33, 0.33]) {
          const rx = w * 0.5 + carW * side;
          const tg = ctx.createLinearGradient(rx, carY + carH - 8, rx, artH);
          tg.addColorStop(0, 'rgba(235, 58, 36, 0.42)');
          tg.addColorStop(1, 'rgba(186, 36, 22, 0)');
          ctx.fillStyle = tg;
          ctx.fillRect(rx - 22, carY + carH - 8, 44, artH - (carY + carH - 8));
        }
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.beginPath();
        ctx.ellipse(w * 0.5, carY + carH - 4, carW * 0.52, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(loadedThird, carX, carY, carW, carH);
      }
      break;
    }

    default: {
      ctx.fillStyle = design.cardBg;
      ctx.fillRect(0, 0, w, artH);
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, 0, 0, w, artH);
      }
      break;
    }
  }

  ctx.restore();
}

export function createDesignCardTexture(
  design: DesignEntry,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const width = 1024;
  const height = 740;
  const artHeight = 590;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 16);

  const renderCard = (
    mainImg?: HTMLImageElement,
    altImg?: HTMLImageElement,
    thirdImg?: HTMLImageElement,
  ) => {
    ctx.clearRect(0, 0, width, height);
    roundRectPath(ctx, 4, 4, width - 8, height - 8, 28);
    ctx.save();
    ctx.clip();

    drawArtworkScene(ctx, design, width, artHeight, mainImg, altImg, thirdImg);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, artHeight, width, height - artHeight);

    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, artHeight);
    ctx.lineTo(width, artHeight);
    ctx.stroke();

    ctx.fillStyle = '#111111';
    ctx.font = '600 30px "Space Grotesk", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(design.title, 34, artHeight + 62);

    ctx.fillStyle = 'rgba(17,17,17,0.55)';
    ctx.font = '400 18px "Space Grotesk", sans-serif';
    ctx.fillText(`${design.inspiration}  ·  ${design.category}`, 34, artHeight + 102);

    ctx.fillStyle = '#f3f3f0';
    roundRectPath(ctx, width - 118, artHeight + 44, 84, 38, 19);
    ctx.fill();
    ctx.fillStyle = '#111111';
    ctx.font = '600 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`#${design.issueNumber}`, width - 76, artHeight + 64);
    ctx.textAlign = 'left';

    ctx.restore();

    roundRectPath(ctx, 4, 4, width - 8, height - 8, 28);
    ctx.strokeStyle = 'rgba(17,17,17,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    texture.needsUpdate = true;
  };

  renderCard();

  const primarySrc = MOTIF_IMAGES[design.previewMotif];
  if (primarySrc) {
    const altSrc =
      design.previewMotif === 'liquid-split'
        ? '/assets/lando-back.jpg'
        : design.previewMotif === 'endless-road'
          ? '/assets/via-solis-fragrance.jpg'
          : undefined;

    const thirdSrc =
      design.previewMotif === 'endless-road' ? '/assets/via-solis-car.png' : undefined;

    Promise.all([
      loadCachedImage(primarySrc),
      altSrc ? loadCachedImage(altSrc) : Promise.resolve(undefined),
      thirdSrc ? loadCachedImage(thirdSrc) : Promise.resolve(undefined),
    ])
      .then(([mainImg, altImg, thirdImg]) => {
        renderCard(mainImg, altImg, thirdImg);
      })
      .catch(() => {
        // Keep synchronous fallback if image failed to load
      });
  }

  return texture;
}
