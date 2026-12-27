import { useEffect, useRef, type MutableRefObject } from 'react';

interface Particle {
  // Normalized target position relative to the portrait box (0..1)
  tx: number;
  ty: number;
  // Starting scattered swirl offset in normalized space
  angle: number;
  radius: number;
  zDepth: number;
  // Current interactive hover offset in px
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  // Visual attributes
  size: number;
  alpha: number;
  shade: number; // 140..255 monochrome brightness
  twinklePhase: number;
}

interface ParticlePortraitCanvasProps {
  imageSrc: string;
  progressRef: MutableRefObject<number>;
  className?: string;
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function detectTransparency(img: HTMLImageElement): boolean {
  const probeW = 64;
  const probeH = Math.max(1, Math.round(probeW * (img.naturalHeight / Math.max(1, img.naturalWidth))));
  const off = document.createElement('canvas');
  off.width = probeW;
  off.height = probeH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, probeW, probeH);
  const data = ctx.getImageData(0, 0, probeW, probeH).data;
  let transparentCount = 0;
  const total = probeW * probeH;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 220) transparentCount++;
  }
  return transparentCount / total > 0.05;
}

/**
 * Fallback silhouette mask only used if someone replaces the PNG with an opaque JPG.
 */
function opaqueFallbackMask(nx: number, ny: number): number {
  const hx = (nx - 0.545) / 0.245;
  const hy = (ny - 0.295) / 0.29;
  const headMask = 1 - smoothstep(0.76, 1.04, Math.sqrt(hx * hx + hy * hy));
  const bx = (nx - 0.5) / 0.56;
  const by = (ny - 0.91) / 0.45;
  const bodyMask = (1 - smoothstep(0.74, 1.02, Math.sqrt(bx * bx + by * by))) * smoothstep(0.42, 0.56, ny);
  return Math.min(1, Math.max(headMask, bodyMask)) * smoothstep(0, 0.14, 1 - ny);
}

function buildMonochromePortraitCanvas(
  img: HTMLImageElement,
  hasTransparency: boolean,
  isMobile: boolean
): HTMLCanvasElement {
  const targetW = isMobile ? 480 : 720;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const targetH = Math.round(targetW * aspect);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, targetW, targetH);

  // When using our pre-graded transparent PNG cutout, keep its exact crisp monochrome pixels & alpha!
  if (hasTransparency) {
    return canvas;
  }

  // Fallback for opaque JPGs
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imgData.data;
  for (let y = 0; y < targetH; y++) {
    const ny = y / Math.max(1, targetH - 1);
    for (let x = 0; x < targetW; x++) {
      const nx = x / Math.max(1, targetW - 1);
      const idx = (y * targetW + x) * 4;
      const lum = Math.pow(
        Math.max(0, Math.min(1, ((0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255 - 0.04) / 0.92)),
        0.9
      );
      const bw = Math.round(lum * 250);
      data[idx] = bw;
      data[idx + 1] = bw;
      data[idx + 2] = bw;
      data[idx + 3] = Math.round(opaqueFallbackMask(nx, ny) * 255);
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function buildParticlesFromImage(
  img: HTMLImageElement,
  hasTransparency: boolean,
  isMobile: boolean
): Particle[] {
  const sampleW = isMobile ? 128 : 196;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const sampleH = Math.round(sampleW * aspect);

  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const particles: Particle[] = [];
  const maxParticles = isMobile ? 2800 : 6800;

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      const nx = x / Math.max(1, sampleW - 1);
      const ny = y / Math.max(1, sampleH - 1);

      const mask = hasTransparency ? a : opaqueFallbackMask(nx, ny);
      if (mask < 0.22) continue;

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Edge strength highlights hair outline, eyes, collar, watch & blazer lapels
      const xL = Math.max(0, x - 1);
      const xR = Math.min(sampleW - 1, x + 1);
      const yU = Math.max(0, y - 1);
      const yD = Math.min(sampleH - 1, y + 1);
      const iL = (y * sampleW + xL) * 4;
      const iR = (y * sampleW + xR) * 4;
      const iU = (yU * sampleW + x) * 4;
      const iD = (yD * sampleW + x) * 4;
      const gx = (data[iR] - data[iL]) / 255;
      const gy = (data[iD] - data[iU]) / 255;
      const gAlpha = Math.abs(data[iR + 3] - data[iL + 3]) / 255 + Math.abs(data[iD + 3] - data[iU + 3]) / 255;
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 3.8 + gAlpha * 0.6);

      const tone = Math.pow(Math.max(0, Math.min(1, (lum - 0.05) / 0.9)), 0.88);
      const visual = Math.min(1, tone * 0.72 + edge * 0.58);

      const rand = hash2d(x, y);
      const keepProb = Math.min(0.92, (0.045 + visual * 0.6) * mask);
      if (rand > keepProb) continue;

      const jitterX = (hash2d(x + 13, y + 7) - 0.5) * 0.004;
      const jitterY = (hash2d(x + 29, y + 3) - 0.5) * 0.004;

      const angle = hash2d(x * 1.7, y * 2.3) * Math.PI * 2;
      const radius = 0.55 + hash2d(x + 41, y + 19) * 1.35;
      const zDepth = 0.6 + hash2d(x + 59, y + 31) * 0.9;

      const shade = Math.round(Math.min(255, Math.max(155, 150 + visual * 105)));
      const alpha = Math.min(0.94, (0.3 + visual * 0.64) * mask);
      const size = (isMobile ? 0.95 : 1.05) + (visual > 0.55 ? 0.65 : 0.25);

      particles.push({
        tx: nx + jitterX,
        ty: ny + jitterY,
        angle,
        radius,
        zDepth,
        ox: 0,
        oy: 0,
        vx: 0,
        vy: 0,
        size,
        alpha,
        shade,
        twinklePhase: hash2d(x + 71, y + 53) * Math.PI * 2,
      });
    }
  }

  if (particles.length > maxParticles) {
    const step = particles.length / maxParticles;
    const thinned: Particle[] = [];
    for (let i = 0; i < maxParticles; i++) {
      thinned.push(particles[Math.floor(i * step)]);
    }
    return thinned;
  }

  return particles;
}

export function ParticlePortraitCanvas({
  imageSrc,
  progressRef,
  className = '',
}: ParticlePortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMobile = window.innerWidth < 768;
    let particles: Particle[] = [];
    let bwPortrait: HTMLCanvasElement | null = null;
    let hasTransparency = false;
    let imageLoaded = false;
    let imgAspect = 789 / 720;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drawW = 0;
    let drawH = 0;
    let offsetX = 0;
    let offsetY = 0;

    const layoutCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fit portrait cleanly without ever stretching/distorting, anchored bottom-right
      const boxAspect = height / width;
      if (imgAspect > boxAspect) {
        drawH = height;
        drawW = drawH / imgAspect;
      } else {
        drawW = width;
        drawH = drawW * imgAspect;
      }
      offsetX = width - drawW;
      offsetY = height - drawH;
    };

    const drawFrame = (timeSec: number) => {
      ctx.clearRect(0, 0, width, height);
      if (!imageLoaded || !bwPortrait) return;

      const rawP = prefersReduced ? 1 : Math.max(0, Math.min(1, progressRef.current));
      if (rawP <= 0.002) return;

      // Smooth cubic ease-out for swirl assembly
      const p = 1 - Math.pow(1 - rawP, 3);
      const scatter = 1 - p;
      const swirlSpin = scatter * 2.1;

      const cx = offsetX + drawW * 0.54;
      const cy = offsetY + drawH * 0.38;

      // 1) Pure transparent B&W portrait cutout (NO background halo so giant PORTFOLIO shows cleanly behind!)
      const photoAlpha = prefersReduced ? 0.96 : smoothstep(0.42, 0.95, rawP) * 0.96;
      if (photoAlpha > 0.01) {
        const settleScale = prefersReduced ? 1 : 1.04 - smoothstep(0.42, 1.0, rawP) * 0.04;
        const breathe = prefersReduced ? 1 : 1 + Math.sin(timeSec * 0.85) * 0.005;
        const s = settleScale * breathe;
        const wScaled = drawW * s;
        const hScaled = drawH * s;
        const px = offsetX + (drawW - wScaled) * 0.5;
        const py = offsetY + (drawH - hScaled);

        ctx.save();
        ctx.globalAlpha = photoAlpha;
        ctx.drawImage(bwPortrait, px, py, wScaled, hScaled);
        ctx.restore();
      }

      // 2) Interactive monochrome stipple particles:
      //    - Full intensity while swirling in to assemble the portrait
      //    - Settle to a refined shimmering dust layer that gently parts on mouse hover
      const particlePresence = prefersReduced
        ? 0.24
        : 1 - smoothstep(0.62, 1.0, rawP) * 0.68; // 1.0 swirl -> 0.32 living shimmer
      const hoverRadius = isMobile ? 64 : 108;
      const hoverRadiusSq = hoverRadius * hoverRadius;
      const pointerX = pointerRef.current.x;
      const pointerY = pointerRef.current.y;
      const pointerActive = pointerRef.current.active && rawP > 0.68 && !prefersReduced;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const targetX = offsetX + pt.tx * drawW;
        const targetY = offsetY + pt.ty * drawH;

        let x = targetX;
        let y = targetY;

        if (scatter > 0.001) {
          const theta = pt.angle + swirlSpin * pt.zDepth;
          const dist = pt.radius * Math.max(drawW, drawH) * 0.72 * scatter;
          x = targetX * p + (cx + Math.cos(theta) * dist) * scatter;
          y = targetY * p + (cy + Math.sin(theta) * dist * 0.85) * scatter;
        } else if (!prefersReduced) {
          x += Math.sin(timeSec * 0.85 + pt.twinklePhase) * 0.55;
          y += Math.cos(timeSec * 0.72 + pt.twinklePhase * 1.3) * 0.55;
        }

        let hoverBoost = 0;
        if (pointerActive) {
          const dx = x + pt.ox - pointerX;
          const dy = y + pt.oy - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < hoverRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const t = 1 - dist / hoverRadius;
            const force = t * 2.5;
            pt.vx += (dx / dist) * force;
            pt.vy += (dy / dist) * force;
            hoverBoost = t * 0.72;
          }
        }

        if (!prefersReduced) {
          pt.vx += -pt.ox * 0.085;
          pt.vy += -pt.oy * 0.085;
          pt.vx *= 0.82;
          pt.vy *= 0.82;
          pt.ox += pt.vx;
          pt.oy += pt.vy;
        }

        const drawX = x + pt.ox;
        const drawY = y + pt.oy;
        const twinkle = prefersReduced
          ? 1
          : 0.78 + Math.sin(timeSec * 1.9 + pt.twinklePhase) * 0.22;
        const finalAlpha = Math.min(
          0.95,
          pt.alpha * Math.min(1, rawP * 1.6) * (particlePresence + hoverBoost) * twinkle
        );
        if (finalAlpha <= 0.025) continue;

        const size = pt.size * (scatter > 0.05 ? 0.85 + scatter * 0.55 : 1.0 + hoverBoost * 0.7);
        ctx.fillStyle = `rgba(${pt.shade},${pt.shade},${pt.shade},${finalAlpha.toFixed(3)})`;
        ctx.fillRect(drawX - size * 0.5, drawY - size * 0.5, size, size);
      }
    };

    const startLoop = () => {
      if (rafId || !isVisible || !isPageVisible) return;
      const tick = (now: number) => {
        drawFrame(now * 0.001);
        if (isVisible && isPageVisible && !prefersReduced) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
        }
      };
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      imgAspect = img.naturalHeight / Math.max(1, img.naturalWidth);
      hasTransparency = detectTransparency(img);
      bwPortrait = buildMonochromePortraitCanvas(img, hasTransparency, isMobile);
      particles = buildParticlesFromImage(img, hasTransparency, isMobile);
      imageLoaded = true;
      layoutCanvas();
      drawFrame(0);
      if (!prefersReduced) startLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
    };

    const handleResize = () => {
      const nextMobile = window.innerWidth < 768;
      if (nextMobile !== isMobile && imageLoaded) {
        isMobile = nextMobile;
        bwPortrait = buildMonochromePortraitCanvas(img, hasTransparency, isMobile);
        particles = buildParticlesFromImage(img, hasTransparency, isMobile);
      }
      layoutCanvas();
      drawFrame(performance.now() * 0.001);
    };

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible && isVisible && !prefersReduced) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && isPageVisible && !prefersReduced) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    layoutCanvas();
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [imageSrc, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full ${className}`}
      aria-label="Transparent animated black and white portrait of Nithish Kumar J"
    />
  );
}
