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
  'genie-cards': '/assets/editorial-arch.jpg',
  'product-can': '/assets/editorial-botanical.jpg',
  'clip-mask': '/assets/metalab-chrome.jpg',
  'agentic-cursors': '/assets/sahir-portrait.jpg',
  'hyperspace-rings': '/assets/editorial-coastal.jpg',
  'cylinder-arc': '/assets/editorial-object.jpg',
};

function drawArtworkScene(
  ctx: CanvasRenderingContext2D,
  design: DesignEntry,
  w: number,
  artH: number,
  loadedMain?: HTMLImageElement,
  loadedAlt?: HTMLImageElement,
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
      // Organic fluid tear cutout revealing helmet underneath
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

        // Subtle liquid sheen edge
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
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

      // Perspective corridor lines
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

      // Elevated spatial UI slabs
      const slabs = [
        { x: 0.28, y: 0.22, sw: 0.44, sh: 0.16, title: 'EXPONENTIAL' },
        { x: 0.21, y: 0.44, sw: 0.58, sh: 0.2, title: 'AGENTIC' },
        { x: 0.14, y: 0.7, sw: 0.72, sh: 0.22, title: 'SIDEKICK' },
      ];
      for (const s of slabs) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
        roundRectPath(ctx, w * s.x, artH * s.y, w * s.sw, artH * s.sh, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(191, 219, 254, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#e0f2fe';
        ctx.font = '600 22px "Space Grotesk", sans-serif';
        ctx.fillText(s.title, w * s.x + 24, artH * s.y + 42);
      }
      break;
    }

    case 'physics-crosses': {
      const studio = ctx.createRadialGradient(w * 0.5, artH * 0.42, 40, w * 0.5, artH * 0.5, w * 0.62);
      studio.addColorStop(0, '#f3f3f1');
      studio.addColorStop(1, '#d8d8d4');
      ctx.fillStyle = studio;
      ctx.fillRect(0, 0, w, artH);

      // Soft studio sculptural spheres/capsules with realistic shaded gradients
      const forms = [
        { x: 0.34, y: 0.48, r: 105, c1: '#3f3f46', c2: '#09090b' },
        { x: 0.52, y: 0.38, r: 122, c1: '#bef264', c2: '#4d7c0f' },
        { x: 0.68, y: 0.55, r: 108, c1: '#fca5a5', c2: '#b91c1c' },
        { x: 0.45, y: 0.66, r: 96, c1: '#ffffff', c2: '#cbd5e1' },
      ];
      for (const f of forms) {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.18)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 18;
        const g = ctx.createRadialGradient(
          w * f.x - f.r * 0.28,
          artH * f.y - f.r * 0.28,
          f.r * 0.1,
          w * f.x,
          artH * f.y,
          f.r,
        );
        g.addColorStop(0, f.c1);
        g.addColorStop(1, f.c2);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(w * f.x, artH * f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'particle-bear': {
      const bg = ctx.createRadialGradient(w * 0.5, artH * 0.45, 20, w * 0.5, artH * 0.5, w * 0.6);
      bg.addColorStop(0, '#2a3444');
      bg.addColorStop(0.55, '#111620');
      bg.addColorStop(1, '#07090e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, artH);

      // Glowing ice pedestal ellipse
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, artH * 0.84, 240, 36, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Fine dense particle silhouette with dispersive right wake
      for (let i = 0; i < 2400; i++) {
        const a = i * 2.39996;
        const rad = Math.sqrt((i % 500) / 500);
        const isHead = i % 3 === 0;
        const cy = isHead ? 0.34 : 0.58;
        const rx = isHead ? 72 : 102;
        const ry = isHead ? 68 : 112;
        let px = w * 0.48 + Math.cos(a) * rad * rx;
        const py = artH * cy + Math.sin(a) * rad * ry;
        if (px > w * 0.5) {
          const scatter = (px - w * 0.5) / 110;
          px += scatter * 190 * ((i % 7) / 6);
        }
        const alpha = px > w * 0.55 ? 0.34 : 0.78;
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha})`;
        ctx.fillRect(px, py, 2, 2);
      }
      break;
    }

    case 'genie-cards': {
      ctx.fillStyle = '#0c0c0e';
      ctx.fillRect(0, 0, w, artH);
      // Curved genie-pinched editorial photography frame
      const left = w * 0.22;
      const right = w * 0.78;
      const top = artH * 0.1;
      const bot = artH * 0.9;
      const pinch = w * 0.14;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(left, top);
      ctx.lineTo(right, top);
      ctx.bezierCurveTo(right - pinch, artH * 0.42, right - pinch, artH * 0.72, right - pinch * 0.45, bot);
      ctx.lineTo(left + pinch * 0.45, bot);
      ctx.bezierCurveTo(left + pinch, artH * 0.72, left + pinch, artH * 0.42, left, top);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = '#f2f1ec';
      ctx.fillRect(left, top, right - left, bot - top);
      if (loadedMain) {
        drawImageCover(ctx, loadedMain, left + 26, top + 24, right - left - 52, (bot - top) * 0.65);
      }
      ctx.fillStyle = '#111111';
      ctx.font = '600 40px "Instrument Serif", Georgia, serif';
      ctx.fillText('Canary Islands x Expedia', left + 36, bot - 48);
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
      // Subtle center dark shadow + metallic beverage can overlay
      ctx.save();
      ctx.translate(w * 0.5, artH * 0.5);
      ctx.rotate(0.2);
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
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
        drawImageCover(ctx, loadedMain, w * 0.08, artH * 0.1, w * 0.84, artH * 0.8);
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
      // Blueprint wireframes + live agent tags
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

  const renderCard = (mainImg?: HTMLImageElement, altImg?: HTMLImageElement) => {
    ctx.clearRect(0, 0, width, height);
    roundRectPath(ctx, 4, 4, width - 8, height - 8, 28);
    ctx.save();
    ctx.clip();

    // Top 80%: pure uncluttered studio artwork
    drawArtworkScene(ctx, design, width, artHeight, mainImg, altImg);

    // Bottom 20%: crisp gallery white editorial caption bar (Oktave Studio style)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, artHeight, width, height - artHeight);

    ctx.strokeStyle = 'rgba(17,17,17,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, artHeight);
    ctx.lineTo(width, artHeight);
    ctx.stroke();

    // Left: Title & subtitle/studio
    ctx.fillStyle = '#111111';
    ctx.font = '600 30px "Space Grotesk", sans-serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(design.title, 34, artHeight + 62);

    ctx.fillStyle = 'rgba(17,17,17,0.55)';
    ctx.font = '400 18px "Space Grotesk", sans-serif';
    ctx.fillText(`${design.inspiration}  ·  ${design.category}`, 34, artHeight + 102);

    // Right: Minimalist issue pill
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

    // Subtle crisp gallery border
    roundRectPath(ctx, 4, 4, width - 8, height - 8, 28);
    ctx.strokeStyle = 'rgba(17,17,17,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();

    texture.needsUpdate = true;
  };

  // Initial synchronous draw so geometry appears on frame 1
  renderCard();

  // Async image decoration for crisp photographic cards
  const primarySrc = MOTIF_IMAGES[design.previewMotif];
  if (primarySrc) {
    const altSrc =
      design.previewMotif === 'liquid-split' ? '/assets/lando-back.jpg' : undefined;

    Promise.all([
      loadCachedImage(primarySrc),
      altSrc ? loadCachedImage(altSrc) : Promise.resolve(undefined),
    ])
      .then(([mainImg, altImg]) => {
        renderCard(mainImg, altImg);
      })
      .catch(() => {
        // Keep synchronous fallback if image failed to load
      });
  }

  return texture;
}
