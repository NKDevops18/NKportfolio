import { useEffect, useRef, type MutableRefObject } from 'react';

interface ColorParticle {
  tx: number; // normalized 0..1 target inside portrait box
  ty: number;
  sx: number; // scattered start offset from center (normalized)
  sy: number;
  spin: number;
  r: number;
  g: number;
  b: number;
  a: number;
  size: number;
  delay: number; // staggered arrival 0..0.28
}

interface ColorParticlePortraitProps {
  imageSrc: string;
  progressRef: MutableRefObject<number>;
  className?: string;
}

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function buildParticles(img: HTMLImageElement, isMobile: boolean): ColorParticle[] {
  const sampleW = isMobile ? 124 : 210;
  const aspect = img.naturalHeight / Math.max(1, img.naturalWidth);
  const sampleH = Math.round(sampleW * aspect);

  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const stride = isMobile ? 2 : 2;
  const maxCount = isMobile ? 2600 : 7200;
  const list: ColorParticle[] = [];

  for (let y = 0; y < sampleH; y += stride) {
    for (let x = 0; x < sampleW; x += stride) {
      const idx = (y * sampleW + x) * 4;
      const a = data[idx + 3] / 255;
      if (a < 0.25) continue;

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const nx = x / Math.max(1, sampleW - 1);
      const ny = y / Math.max(1, sampleH - 1);

      // Keep nearly all visible portrait pixels while respecting alpha
      const keep = Math.min(1, 0.35 + a * 0.65);
      if (hash2d(x, y) > keep) continue;

      // Scatter outward from ALL sides around the portrait
      const angle = hash2d(x * 1.9, y * 2.7) * Math.PI * 2;
      const dist = 0.85 + hash2d(x + 31, y + 17) * 1.35;
      const sx = 0.5 + Math.cos(angle) * dist;
      const sy = 0.45 + Math.sin(angle) * dist * 0.9;

      list.push({
        tx: nx + (hash2d(x + 7, y + 13) - 0.5) * 0.004,
        ty: ny + (hash2d(x + 19, y + 3) - 0.5) * 0.004,
        sx,
        sy,
        spin: (hash2d(x + 43, y + 29) - 0.5) * 1.6,
        r,
        g,
        b,
        a: Math.min(1, a),
        size: (isMobile ? 1.5 : 1.45) + hash2d(x + 53, y + 61) * 1.15,
        delay: hash2d(x + 71, y + 89) * 0.26,
      });
    }
  }

  if (list.length > maxCount) {
    const step = list.length / maxCount;
    const out: ColorParticle[] = [];
    for (let i = 0; i < maxCount; i++) {
      out.push(list[Math.floor(i * step)]);
    }
    return out;
  }

  return list;
}

export function ColorParticlePortrait({
  imageSrc,
  progressRef,
  className = '',
}: ColorParticlePortraitProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMobile = window.innerWidth < 768;
    let particles: ColorParticle[] = [];
    let imageLoaded = false;
    let imgAspect = 810 / 740;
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

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Fit portrait cleanly without stretching, centered horizontally and anchored to bottom
      const boxAspect = height / width;
      if (imgAspect > boxAspect) {
        drawH = height;
        drawW = drawH / imgAspect;
      } else {
        drawW = width;
        drawH = drawW * imgAspect;
      }
      offsetX = (width - drawW) * 0.5;
      offsetY = height - drawH;
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      if (!imageLoaded) return;

      const rawP = prefersReduced ? 1 : Math.max(0, Math.min(1, progressRef.current));
      if (rawP <= 0.002) return;

      // Cross-fade gently into the sharp natural-color transparent photo once formed (0.70 -> 1.0)
      const photoAlpha = prefersReduced ? 1 : smoothstep(0.68, 1.0, rawP);
      if (photoAlpha > 0.005) {
        ctx.save();
        ctx.globalAlpha = photoAlpha;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        ctx.restore();
      }

      // Fade particle overlay cleanly away once the sharp portrait has fully revealed
      const particleLayerFade = prefersReduced ? 0 : 1 - smoothstep(0.76, 1.0, rawP);
      if (particleLayerFade > 0.005) {
        for (let i = 0; i < particles.length; i++) {
          const pt = particles[i];
          const localP = Math.max(0, Math.min(1, (rawP - pt.delay) / (0.86 - pt.delay)));
          if (localP <= 0) continue;

          const e = easeInOutCubic(localP);
          const inv = 1 - e;

          // Subtle curved drift in from all sides
          const baseX = pt.sx * inv + pt.tx * e;
          const baseY = pt.sy * inv + pt.ty * e;
          const swirl = inv * pt.spin * 0.16;
          const cosS = Math.cos(swirl);
          const sinS = Math.sin(swirl);
          const dx = baseX - 0.5;
          const dy = baseY - 0.45;

          const x = offsetX + (0.5 + dx * cosS - dy * sinS) * drawW;
          const y = offsetY + (0.45 + dx * sinS + dy * cosS) * drawH;
          if (x < -20 || x > width + 20 || y < -20 || y > height + 20) continue;

          const alpha = pt.a * Math.min(1, localP * 1.6) * particleLayerFade;
          if (alpha <= 0.02) continue;

          // Blend slightly from emerald mist early on to natural photo RGB as it lands
          const blend = smoothstep(0.25, 0.85, localP);
          const r = Math.round(94 * (1 - blend) + pt.r * blend);
          const g = Math.round(190 * (1 - blend) + pt.g * blend);
          const b = Math.round(151 * (1 - blend) + pt.b * blend);
          const s = pt.size * (0.85 + inv * 0.65);

          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
        }
      }
    };

    const startLoop = () => {
      if (rafId || !isVisible || !isPageVisible || prefersReduced) return;
      const tick = () => {
        drawFrame();
        // Keep looping while particles are forming; stop automatically once sharp photo fully settles
        if (isVisible && isPageVisible && !prefersReduced && progressRef.current < 1.001) {
          rafId = requestAnimationFrame(tick);
        } else {
          drawFrame();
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

    // Expose a clean way for external GSAP skip/update to force a redraw
    const checkTick = () => {
      if (imageLoaded) {
        drawFrame();
        if (progressRef.current >= 1) {
          window.clearInterval(interval);
        } else if (!prefersReduced && !rafId && isVisible && isPageVisible) {
          startLoop();
        }
      }
    };
    const interval = prefersReduced ? 0 : window.setInterval(checkTick, 120);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;
    img.onload = () => {
      imgAspect = img.naturalHeight / Math.max(1, img.naturalWidth);
      particles = buildParticles(img, isMobile);
      imageLoaded = true;
      layout();
      drawFrame();
      if (!prefersReduced) startLoop();
    };

    const handleResize = () => {
      const nextMobile = window.innerWidth < 768;
      if (nextMobile !== isMobile && imageLoaded) {
        isMobile = nextMobile;
        particles = buildParticles(img, isMobile);
      }
      layout();
      drawFrame();
    };

    const handleVisibility = () => {
      isPageVisible = !document.hidden;
      if (isPageVisible && isVisible && !prefersReduced && progressRef.current < 1) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && isPageVisible && !prefersReduced && progressRef.current < 1) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    layout();
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      stopLoop();
      if (interval) window.clearInterval(interval);
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [imageSrc, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`block w-full h-full ${className}`}
      aria-label="Portrait of Nithish Kumar J"
    />
  );
}
