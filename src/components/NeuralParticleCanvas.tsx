import { useEffect, useRef } from 'react';

interface BgDot {
  x: number; // world X (starts left, moves right)
  y: number; // world Y
  z: number; // depth (far > 1, near -> 0.14)
  vx: number;
  vy: number;
  vz: number;
  baseSize: number;
  baseOpacity: number;
  color: string; // "94,190,151" (#5EBE97) or "214,247,232" (#D6F7E8)
  phase: number;
}

interface NeuralParticleCanvasProps {
  className?: string;
}

const MINT_RGB = '94,190,151'; // #5EBE97
const MIST_RGB = '214,247,232'; // #D6F7E8

function spawnDot(randomProgress = false): BgDot {
  const baseZ = randomProgress ? 0.24 + Math.random() * 2.0 : 1.7 + Math.random() * 0.7;
  const startX = randomProgress
    ? -1.35 + Math.random() * 2.35
    : -1.45 + Math.random() * 0.75;
  const startY = (Math.random() - 0.5) * 1.45;
  const isMint = Math.random() < 0.65;

  return {
    x: startX,
    y: startY,
    z: baseZ,
    vx: 0.12 + Math.random() * 0.14,
    vy: (Math.random() - 0.5) * 0.025,
    vz: 0.16 + Math.random() * 0.18,
    baseSize: 0.8 + Math.random() * 1.9,
    baseOpacity: 0.22 + Math.random() * 0.58,
    color: isMint ? MINT_RGB : MIST_RGB,
    phase: Math.random() * Math.PI * 2,
  };
}

export function NeuralParticleCanvas({ className = '' }: NeuralParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isMobile = window.innerWidth < 768;
    let count = isMobile ? 100 : 250;
    let dots: BgDot[] = Array.from({ length: count }, () => spawnDot(true));

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();

    const targetMouse = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nextMobile = window.innerWidth < 768;
      if (nextMobile !== isMobile) {
        isMobile = nextMobile;
        count = isMobile ? 100 : 250;
        dots = Array.from({ length: count }, () => spawnDot(true));
      }
    };

    const drawFrame = (dt: number, elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);

      mouse.x += (targetMouse.x - mouse.x) * Math.min(1, dt * 3.2);
      mouse.y += (targetMouse.y - mouse.y) * Math.min(1, dt * 3.2);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.min(width, height) * (isMobile ? 0.85 : 0.72);

      for (let i = 0; i < count; i++) {
        const d = dots[i];
        if (!prefersReduced) {
          d.x += d.vx * dt;
          d.y += (d.vy + Math.sin(elapsedSec * 0.4 + d.phase) * 0.012) * dt;
          d.z -= d.vz * dt;

          if (d.z <= 0.14 || d.x > 1.85 || d.y < -1.4 || d.y > 1.4) {
            dots[i] = spawnDot(false);
          }
        }

        const cur = dots[i];
        const invZ = 1 / cur.z;
        const parallaxX = mouse.x * (isMobile ? 6 : 22) * Math.min(1.4, invZ * 0.5);
        const parallaxY = mouse.y * (isMobile ? 4 : 14) * Math.min(1.4, invZ * 0.5);

        const sx = cx + cur.x * focal * invZ + parallaxX;
        const sy = cy + cur.y * focal * invZ + parallaxY;
        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;

        const depthT = Math.max(0, Math.min(1, (2.4 - cur.z) / 2.25));
        const fadeIn = Math.min(1, depthT * 2.2);
        const fadeOutNear = cur.z < 0.36 ? Math.max(0, (cur.z - 0.14) / 0.22) : 1;
        const edgeX =
          (sx < 0 ? Math.max(0, 1 + sx / 90) : 1) *
          (sx > width ? Math.max(0, 1 - (sx - width) / 90) : 1);

        const alpha = Math.min(0.88, cur.baseOpacity * (0.28 + depthT * 0.85) * fadeIn * fadeOutNear * edgeX);
        if (alpha <= 0.02) continue;

        const r = cur.baseSize * (0.45 + Math.pow(depthT, 1.25) * 1.45);

        if (r > 1.7) {
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.0);
          halo.addColorStop(0, `rgba(${cur.color},${(alpha * 0.32).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${cur.color},0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 3.0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${cur.color},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const startLoop = () => {
      if (rafId || !isVisible || !isPageVisible || prefersReduced) return;
      lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
        lastTime = now;
        drawFrame(dt, now * 0.001);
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

    const onMouseMove = (e: MouseEvent) => {
      targetMouse.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouse.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onMouseLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
    };

    const onVisibility = () => {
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
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    resize();
    drawFrame(0, 0);
    if (!prefersReduced) startLoop();

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none block w-full h-full ${className}`}
      aria-hidden="true"
    />
  );
}
