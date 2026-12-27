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
  shade: number; // 180..255 monochrome brightness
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
 * (head/hair ellipse + widening shoulders/torso) so light studio walls
 * fade cleanly into the near-black hero background.
 */
function portraitSilhouetteMask(nx: number, ny: number): number {
  // Head & hair oval (tight enough to drop side walls cleanly)
  const hx = (nx - 0.545) / 0.235;
  const hy = (ny - 0.295) / 0.275;
  const headDist = Math.sqrt(hx * hx + hy * hy);
  const headMask = 1 - smoothstep(0.82, 1.04, headDist);

  // Shoulders & blazer body (lower half widening cleanly toward edges)
  const bx = (nx - 0.5) / 0.54;
  const by = (ny - 0.92) / 0.45;
  const bodyDist = Math.sqrt(bx * bx + by * by);
  const bodyMask = (1 - smoothstep(0.8, 1.02, bodyDist)) * smoothstep(0.45, 0.56, ny);

  const edgeFade =
    smoothstep(0.0, 0.04, nx) *
    smoothstep(0.0, 0.04, 1 - nx) *
    smoothstep(0.02, 0.07, ny) *
    smoothstep(0.0, 0.06, 1 - ny);

  return Math.min(1, Math.max(headMask, bodyMask)) * edgeFade;
}

function buildParticlesFromImage(img: HTMLImageElement, isMobile: boolean): Particle[] {
  const sampleW = isMobile ? 132 : 200;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const sampleH = Math.round(sampleW * aspect);

  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  // Detect whether the uploaded image already has a transparent background
  let transparentCount = 0;
  const totalPixels = sampleW * sampleH;
  for (let i = 3; i < data.length; i += 16) {
    if (data[i] < 220) transparentCount++;
  }
  const hasTransparency = transparentCount / (totalPixels / 4) > 0.05;

  const particles: Particle[] = [];
  const maxParticles = isMobile ? 3600 : 9000;

  for (let y = 0; y < sampleH; y++) {
    for (let x = 0; x < sampleW; x++) {
      const idx = (y * sampleW + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3] / 255;

      const nx = x / Math.max(1, sampleW - 1);
      const ny = y / Math.max(1, sampleH - 1);

      let mask = 1;
      if (hasTransparency) {
        if (a < 0.25) continue;
        mask = a;
      } else {
        mask = portraitSilhouetteMask(nx, ny);
        if (mask < 0.08) continue;
      }

      // Grayscale luminance (0..1) and saturation (0..1)
      let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const rN = r / 255;
      const gN = g / 255;
      const bN = b / 255;
      const sat = Math.max(rN, gN, bN) - Math.min(rN, gN, bN);

      // Remove flat neutral studio walls left/right of head while preserving ears & hair
      if (!hasTransparency && ny < 0.55 && (nx < 0.365 || nx > 0.725)) {
        if (sat < 0.1 && lum > 0.11) continue;
      }

      // Central difference edge strength for hair curls & collar/blazer definition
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

      // True portrait tone curve: keeps eyes, brows, nostrils & lips crisp dark negative space
      let tone = Math.max(0, Math.min(1, (lum - 0.07) / 0.88));
      tone = Math.pow(tone, 0.88);

      // Subtle rim/texture inside dark hair crown so full hair silhouette reads cleanly
      if (!hasTransparency) {
        const chx = (nx - 0.545) / 0.215;
        const chy = (ny - 0.19) / 0.14;
        const inHairCrown = 1 - smoothstep(0.75, 1.05, Math.sqrt(chx * chx + chy * chy));
        if (inHairCrown > 0.2 && lum < 0.14) {
          tone = Math.max(tone, 0.12 * inHairCrown + edge * 0.42);
        }

        // Subtle stippled blazer silhouette so shoulders frame the portrait
        if (ny > 0.55 && lum < 0.2 && sat > 0.05) {
          tone = Math.max(tone, 0.14 + edge * 0.26);
        }
      }

      // Stochastic stippling density strictly follows portrait tone
      const rand = hash2d(x, y);
      const keepProb = Math.min(0.95, (0.03 + tone * 0.86) * mask);
      if (rand > keepProb) continue;

      const jitterX = (hash2d(x + 13, y + 7) - 0.5) * (1.8 / 540);
      const jitterY = (hash2d(x + 29, y + 3) - 0.5) * (1.8 / 540);

      const angle = hash2d(x * 1.7, y * 2.3) * Math.PI * 2;
      const radius = 0.55 + hash2d(x + 41, y + 19) * 1.35;
      const zDepth = 0.6 + hash2d(x + 59, y + 31) * 0.9;

      const shade = Math.round(Math.min(255, Math.max(120, 115 + tone * 140)));
      const alpha = Math.min(0.98, (0.35 + tone * 0.65) * mask);
      const size = (isMobile ? 0.95 : 1.0) + (tone > 0.55 ? 0.6 : 0.25);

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

  // Deterministic cap to guarantee silky 60fps even on huge displays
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
    let imageLoaded = false;
    let imgAspect = 1.08;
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
      if (!imageLoaded || particles.length === 0) return;

      const rawP = prefersReduced ? 1 : Math.max(0, Math.min(1, progressRef.current));
      if (rawP <= 0.002) return;

      // Smooth cubic ease-out for swirl assembly
      const p = 1 - Math.pow(1 - rawP, 3);
      const scatter = 1 - p;
      const swirlSpin = scatter * 2.4;

      const cx = offsetX + drawW * 0.52;
      const cy = offsetY + drawH * 0.44;
      const hoverRadius = isMobile ? 64 : 96;
      const hoverRadiusSq = hoverRadius * hoverRadius;
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pointerActive = pointerRef.current.active && rawP > 0.72 && !prefersReduced;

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
        }

        // Gentle mouse repulsion with damped spring return
        if (pointerActive) {
          const dx = x + pt.ox - px;
          const dy = y + pt.oy - py;
          const distSq = dx * dx + dy * dy;
          if (distSq < hoverRadiusSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / hoverRadius) * 2.6;
            pt.vx += (dx / dist) * force;
            pt.vy += (dy / dist) * force;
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
          : 0.92 + Math.sin(timeSec * 1.6 + pt.twinklePhase) * 0.08;
        const finalAlpha = pt.alpha * Math.min(1, rawP * 1.45) * twinkle;
        if (finalAlpha <= 0.02) continue;

        const radius = pt.size * (scatter > 0.05 ? 0.75 + scatter * 0.55 : 1);
        ctx.fillStyle = `rgba(${pt.shade},${pt.shade},${pt.shade},${finalAlpha.toFixed(3)})`;
        ctx.fillRect(drawX - radius * 0.5, drawY - radius * 0.5, radius, radius);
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
      particles = buildParticlesFromImage(img, isMobile);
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
        particles = buildParticlesFromImage(img, isMobile);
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
      aria-label="Interactive monochrome particle portrait of Nithish Kumar J"
    />
  );
}
