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

/**
 * Computes a soft silhouette mask tailored to an opaque portrait photo
 * (head/hair oval + widening shoulders/torso) so studio walls melt cleanly
 * into the near-black hero background.
 */
function portraitSilhouetteMask(nx: number, ny: number): number {
  // Head & hair oval (centered slightly right to match portrait framing)
  const hx = (nx - 0.545) / 0.245;
  const hy = (ny - 0.295) / 0.29;
  const headDist = Math.sqrt(hx * hx + hy * hy);
  const headMask = 1 - smoothstep(0.75, 1.04, headDist);

  // Shoulders & blazer body (lower half widening smoothly toward edges)
  const bx = (nx - 0.5) / 0.57;
  const by = (ny - 0.91) / 0.46;
  const bodyDist = Math.sqrt(bx * bx + by * by);
  const bodyMask = (1 - smoothstep(0.73, 1.03, bodyDist)) * smoothstep(0.42, 0.56, ny);

  const edgeFade =
    smoothstep(0.0, 0.08, nx) *
    smoothstep(0.0, 0.1, 1 - nx) *
    smoothstep(0.015, 0.085, ny) *
    smoothstep(0.0, 0.16, 1 - ny);

  return Math.min(1, Math.max(headMask, bodyMask)) * edgeFade;
}

/**
 * Soft wall-suppression multiplier for opaque studio portraits (keeps warm
 * skin/ears, dark hair, and clothing untouched while smoothly fading out
 * neutral studio walls on the left/right of the head).
 */
function studioWallFade(nx: number, ny: number, lum: number, sat: number): number {
  if (ny >= 0.56) return 1;
  const isNeutral = 1 - smoothstep(0.05, 0.14, sat);

  // Left bright cream wall / vertical strip
  if (nx < 0.39) {
    const posFade = smoothstep(0.28, 0.39, nx);
    const brightWall = smoothstep(0.16, 0.32, lum) * isNeutral;
    return 1 - brightWall * (1 - posFade);
  }

  // Right neutral dark grey wall
  if (nx > 0.71) {
    const posFade = smoothstep(0.81, 0.71, nx);
    const greyWall = smoothstep(0.08, 0.18, lum) * isNeutral;
    return 1 - greyWall * (1 - posFade);
  }

  return 1;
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
 * Builds a crisp, high-contrast monochrome B&W portrait canvas with soft
 * feathered masking so it blends seamlessly into #050507.
 */
function buildMonochromePortraitCanvas(
  img: HTMLImageElement,
  hasTransparency: boolean,
  isMobile: boolean
): HTMLCanvasElement {
  const targetW = isMobile ? 420 : 620;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const targetH = Math.round(targetW * aspect);

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  ctx.drawImage(img, 0, 0, targetW, targetH);
  const imgData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imgData.data;

  for (let y = 0; y < targetH; y++) {
    const ny = y / Math.max(1, targetH - 1);
    for (let x = 0; x < targetW; x++) {
      const nx = x / Math.max(1, targetW - 1);
      const idx = (y * targetW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      const rN = r / 255;
      const gN = g / 255;
      const bN = b / 255;
      const sat = Math.max(rN, gN, bN) - Math.min(rN, gN, bN);
      const rawLum = 0.299 * rN + 0.587 * gN + 0.114 * bN;

      // High-contrast studio black-and-white grade (subtle silver S-curve)
      let lum = Math.max(0, Math.min(1, (rawLum - 0.04) / 0.92));
      // Gentle S-curve for rich skin midtones, deep blacks, bright crisp shirt
      lum = lum * lum * (3 - 2 * lum) * 0.42 + Math.pow(lum, 0.88) * 0.58;
      // Slight shadow lift in hair/blazer so silhouette stays legible on #050507
      if (ny < 0.3 && rawLum < 0.12) {
        lum = Math.max(lum, rawLum * 1.35 + 0.025);
      }
      const bw = Math.round(Math.min(255, Math.max(0, lum * 250)));

      let alpha = a;
      if (!hasTransparency) {
        const mask = portraitSilhouetteMask(nx, ny);
        const wall = studioWallFade(nx, ny, rawLum, sat);
        alpha = mask * wall;
      } else {
        // Gentle bottom fade even for transparent PNGs
        alpha = a * smoothstep(0.0, 0.12, 1 - ny);
      }

      data[idx] = bw;
      data[idx + 1] = bw;
      data[idx + 2] = bw;
      data[idx + 3] = Math.round(Math.max(0, Math.min(1, alpha)) * 255);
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
  const sampleW = isMobile ? 124 : 185;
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
  const maxParticles = isMobile ? 2600 : 6200;

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      const nx = x / Math.max(1, sampleW - 1);
      const ny = y / Math.max(1, sampleH - 1);

      const rN = r / 255;
      const gN = g / 255;
      const bN = b / 255;
      const sat = Math.max(rN, gN, bN) - Math.min(rN, gN, bN);
      const lum = 0.299 * rN + 0.587 * gN + 0.114 * bN;

      let mask = 1;
      if (hasTransparency) {
        if (a < 0.25) continue;
        mask = a;
      } else {
        mask = portraitSilhouetteMask(nx, ny) * studioWallFade(nx, ny, lum, sat);
        if (mask < 0.12) continue;
      }

      // Edge strength highlights hair outline, eyes, collar, watch & blazer lapels
      const xL = Math.max(0, x - 1);
      const xR = Math.min(sampleW - 1, x + 1);
      const yU = Math.max(0, y - 1);
      const yD = Math.min(sampleH - 1, y + 1);
      const iL = (y * sampleW + xL) * 4;
      const iR = (y * sampleW + xR) * 4;
      const iU = (yU * sampleW + x) * 4;
      const iD = (yD * sampleW + x) * 4;
      const gx =
        (0.299 * (data[iR] - data[iL]) +
          0.587 * (data[iR + 1] - data[iL + 1]) +
          0.114 * (data[iR + 2] - data[iL + 2])) /
        255;
      const gy =
        (0.299 * (data[iD] - data[iU]) +
          0.587 * (data[iD + 1] - data[iU + 1]) +
          0.114 * (data[iD + 2] - data[iU + 2])) /
        255;
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 3.8);

      const tone = Math.pow(Math.max(0, Math.min(1, (lum - 0.06) / 0.88)), 0.88);
      const visual = Math.min(1, tone * 0.72 + edge * 0.55);

      const rand = hash2d(x, y);
      const keepProb = Math.min(0.92, (0.04 + visual * 0.62) * mask);
      if (rand > keepProb) continue;

      const jitterX = (hash2d(x + 13, y + 7) - 0.5) * 0.004;
      const jitterY = (hash2d(x + 29, y + 3) - 0.5) * 0.004;

      const angle = hash2d(x * 1.7, y * 2.3) * Math.PI * 2;
      const radius = 0.55 + hash2d(x + 41, y + 19) * 1.35;
      const zDepth = 0.6 + hash2d(x + 59, y + 31) * 0.9;

      const shade = Math.round(Math.min(255, Math.max(155, 150 + visual * 105)));
      const alpha = Math.min(0.95, (0.3 + visual * 0.65) * mask);
      const size = (isMobile ? 0.9 : 1.0) + (visual > 0.55 ? 0.65 : 0.25);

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
    let imgAspect = 1.095;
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

      // Fit portrait cleanly anchored to bottom-right inside its container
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
      const swirlSpin = scatter * 2.2;

      const cx = offsetX + drawW * 0.54;
      const cy = offsetY + drawH * 0.36;

      // 1) Soft monochrome halo glow behind head so dark hair separates cleanly from #050507
      const haloAlpha = smoothstep(0.35, 1.0, rawP) * 0.14;
      if (haloAlpha > 0.005) {
        const haloR = drawW * 0.46;
        const grad = ctx.createRadialGradient(
          offsetX + drawW * 0.545,
          offsetY + drawH * 0.31,
          haloR * 0.08,
          offsetX + drawW * 0.545,
          offsetY + drawH * 0.31,
          haloR
        );
        grad.addColorStop(0, `rgba(255,255,255,${haloAlpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(217,217,217,${(haloAlpha * 0.38).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(5,5,7,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2) Crisp animated B&W portrait layer materializing cleanly through the particles
      const photoAlpha = prefersReduced ? 0.92 : smoothstep(0.45, 0.96, rawP) * 0.9;
      if (photoAlpha > 0.01) {
        const settleScale = prefersReduced ? 1 : 1.045 - smoothstep(0.45, 1.0, rawP) * 0.045;
        const breathe = prefersReduced ? 1 : 1 + Math.sin(timeSec * 0.85) * 0.006;
        const s = settleScale * breathe;
        const wScaled = drawW * s;
        const hScaled = drawH * s;
        const px = offsetX + (drawW - wScaled) * 0.5;
        const py = offsetY + (drawH - hScaled) * 0.8;

        ctx.save();
        ctx.globalAlpha = photoAlpha;
        ctx.drawImage(bwPortrait, px, py, wScaled, hScaled);

        // Subtle drifting monochrome light sheen (keeps the portrait feeling alive!)
        if (!prefersReduced && rawP > 0.9) {
          ctx.globalCompositeOperation = 'source-atop';
          const sweep = ((timeSec * 0.16) % 1.8) - 0.4;
          const sx = offsetX + sweep * drawW;
          const sheen = ctx.createLinearGradient(sx - drawW * 0.25, 0, sx + drawW * 0.25, drawH);
          sheen.addColorStop(0, 'rgba(255,255,255,0)');
          sheen.addColorStop(0.5, 'rgba(255,255,255,0.08)');
          sheen.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheen;
          ctx.fillRect(offsetX, offsetY, drawW, drawH);
        }
        ctx.restore();
      }

      // 3) Interactive monochrome stipple particles:
      //    - Full intensity while swirling in to form the portrait
      //    - Settle to a visibly shimmering interactive aura over the crisp B&W photo
      const particlePresence = prefersReduced
        ? 0.34
        : 1 - smoothstep(0.65, 1.0, rawP) * 0.45; // 1.0 during swirl -> 0.55 living shimmer
      const hoverRadius = isMobile ? 64 : 102;
      const hoverRadiusSq = hoverRadius * hoverRadius;
      const pointerX = pointerRef.current.x;
      const pointerY = pointerRef.current.y;
      const pointerActive = pointerRef.current.active && rawP > 0.7 && !prefersReduced;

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
          // Subtle living drift once assembled
          x += Math.sin(timeSec * 0.9 + pt.twinklePhase) * 0.55;
          y += Math.cos(timeSec * 0.75 + pt.twinklePhase * 1.3) * 0.55;
        }

        // Gentle mouse repulsion with damped spring return + hover sparkle boost
        let hoverBoost = 0;
        if (pointerActive) {
          const dx = x + pt.ox - pointerX;
          const dy = y + pt.oy - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < hoverRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const t = 1 - dist / hoverRadius;
            const force = t * 2.4;
            pt.vx += (dx / dist) * force;
            pt.vy += (dy / dist) * force;
            hoverBoost = t * 0.65;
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
          0.96,
          pt.alpha * Math.min(1, rawP * 1.6) * (particlePresence + hoverBoost) * twinkle
        );
        if (finalAlpha <= 0.025) continue;

        const size = pt.size * (scatter > 0.05 ? 0.85 + scatter * 0.55 : 1.08 + hoverBoost * 0.65);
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
      aria-label="Animated black and white portrait of Nithish Kumar J"
    />
  );
}
