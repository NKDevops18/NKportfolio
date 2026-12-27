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
  // Head & hair oval (slightly right of center to match portrait framing)
  const hx = (nx - 0.54) / 0.255;
  const hy = (ny - 0.295) / 0.285;
  const headDist = Math.sqrt(hx * hx + hy * hy);
  const headMask = 1 - smoothstep(0.78, 1.05, headDist);

  // Shoulders & blazer body (lower half widening cleanly toward edges)
  const bx = (nx - 0.5) / 0.54;
  const by = (ny - 0.9) / 0.42;
  const bodyDist = Math.sqrt(bx * bx + by * by);
  const bodyMask = (1 - smoothstep(0.76, 1.04, bodyDist)) * smoothstep(0.45, 0.56, ny);

  // Slight fade along very top/left/right outer borders for seamless blend
  const edgeFade =
    smoothstep(0.0, 0.06, nx) *
    smoothstep(0.0, 0.06, 1 - nx) *
    smoothstep(0.01, 0.07, ny) *
    smoothstep(0.0, 0.08, 1 - ny);

  return Math.min(1, Math.max(headMask, bodyMask)) * edgeFade;
}

function buildParticlesFromImage(img: HTMLImageElement, isMobile: boolean): Particle[] {
  const sampleW = isMobile ? 120 : 185;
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
  const stride = isMobile ? 2 : 2;
  const maxParticles = isMobile ? 2100 : 5600;

  for (let y = 0; y < sampleH; y += stride) {
    for (let x = 0; x < sampleW; x += stride) {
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

      // Grayscale luminance (0..1)
      let lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      // Local contrast / edge boost so hair curls, eyes, lips, collar & watch pop cleanly
      let edgeBoost = 0;
      if (x > 1 && x < sampleW - 2 && y > 1 && y < sampleH - 2) {
        const rightIdx = (y * sampleW + (x + 1)) * 4;
        const downIdx = ((y + 1) * sampleW + x) * 4;
        const lumR = (0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2]) / 255;
        const lumD = (0.299 * data[downIdx] + 0.587 * data[downIdx + 1] + 0.114 * data[downIdx + 2]) / 255;
        edgeBoost = Math.min(1, (Math.abs(lum - lumR) + Math.abs(lum - lumD)) * 2.8);
      }

      // Suppress flat bright studio background pixels near head silhouette boundary
      if (!hasTransparency && ny < 0.56) {
        const isWallRegion = nx < 0.34 || nx > 0.77 || ny < 0.08;
        if (isWallRegion && edgeBoost < 0.18) continue;
      }

      // Gentle S-curve for rich cinematic B&W monochrome portrait tone
      lum = Math.max(0, Math.min(1, (lum - 0.06) * 1.18));
      const visualWeight = Math.min(1, lum * 0.88 + edgeBoost * 0.42);

      // Stochastic stippling density (brighter face/shirt/highlights get denser dots)
      const rand = hash2d(x, y);
      const keepProb = (0.14 + visualWeight * 0.78) * mask;
      if (rand > keepProb) continue;

      const jitterX = (hash2d(x + 13, y + 7) - 0.5) * (stride / sampleW) * 0.9;
      const jitterY = (hash2d(x + 29, y + 3) - 0.5) * (stride / sampleH) * 0.9;

      const angle = hash2d(x * 1.7, y * 2.3) * Math.PI * 2;
      const radius = 0.55 + hash2d(x + 41, y + 19) * 1.35;
      const zDepth = 0.6 + hash2d(x + 59, y + 31) * 0.9;

      const shade = Math.round(145 + Math.min(1, lum * 0.95 + edgeBoost * 0.35) * 110);
      const alpha = Math.min(0.98, (0.28 + visualWeight * 0.72) * mask);
      const size = (isMobile ? 0.85 : 0.78) + visualWeight * (isMobile ? 1.05 : 1.15);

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
