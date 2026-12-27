import { useEffect, useRef } from 'react';

interface NeuralNode {
  x: number; // world X (starts left, moves right)
  y: number; // world Y
  z: number; // depth (far > 1, near -> 0.14)
  vx: number;
  vy: number;
  vz: number;
  baseSize: number;
  shade: number; // 180..255 monochrome brightness
  phase: number;
}

interface NeuralPulse {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
}

interface NeuralParticleCanvasProps {
  className?: string;
}

function spawnNode(randomProgress = false): NeuralNode {
  // Spawn on the LEFT side far in the background and travel rightward + toward the viewer
  const baseZ = randomProgress ? 0.25 + Math.random() * 1.95 : 1.75 + Math.random() * 0.65;
  const startX = randomProgress
    ? -1.25 + Math.random() * 2.15
    : -1.35 + Math.random() * 0.7;
  const startY = (Math.random() - 0.5) * 1.35;

  return {
    x: startX,
    y: startY,
    z: baseZ,
    vx: 0.14 + Math.random() * 0.14, // drifts rightward
    vy: (Math.random() - 0.5) * 0.03,
    vz: 0.18 + Math.random() * 0.16, // travels forward toward viewer
    baseSize: 1.15 + Math.random() * 1.25,
    shade: Math.round(180 + Math.random() * 75),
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
    let nodeCount = isMobile ? 50 : 120;
    let nodes: NeuralNode[] = Array.from({ length: nodeCount }, () => spawnNode(true));
    let pulses: NeuralPulse[] = [];

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    let pulseCooldown = 0.6;

    // Smoothed mouse parallax target (-1..1)
    const targetMouse = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };

    // Reusable projected screen coordinate buffers
    let projX = new Float32Array(nodeCount);
    let projY = new Float32Array(nodeCount);
    let projAlpha = new Float32Array(nodeCount);
    let projSize = new Float32Array(nodeCount);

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
        nodeCount = isMobile ? 50 : 120;
        nodes = Array.from({ length: nodeCount }, () => spawnNode(true));
        pulses = [];
        projX = new Float32Array(nodeCount);
        projY = new Float32Array(nodeCount);
        projAlpha = new Float32Array(nodeCount);
        projSize = new Float32Array(nodeCount);
      }
    };

    const drawFrame = (dt: number, elapsedSec: number) => {
      ctx.clearRect(0, 0, width, height);

      // Smooth subtle mouse parallax
      mouse.x += (targetMouse.x - mouse.x) * Math.min(1, dt * 3.5);
      mouse.y += (targetMouse.y - mouse.y) * Math.min(1, dt * 3.5);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const focal = Math.min(width, height) * (isMobile ? 0.85 : 0.72);
      const maxConnectDist = isMobile ? 112 : 148;
      const maxConnectDistSq = maxConnectDist * maxConnectDist;

      // Update & project nodes
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          n.x += n.vx * dt;
          n.y += (n.vy + Math.sin(elapsedSec * 0.45 + n.phase) * 0.015) * dt;
          n.z -= n.vz * dt;

          // Respawn on the left when reaching viewer or leaving right side
          if (n.z <= 0.14 || n.x > 1.85 || n.y < -1.35 || n.y > 1.35) {
            nodes[i] = spawnNode(false);
          }
        }

        const cur = nodes[i];
        const invZ = 1 / cur.z;
        const parallaxX = mouse.x * (isMobile ? 8 : 26) * Math.min(1.4, invZ * 0.5);
        const parallaxY = mouse.y * (isMobile ? 6 : 16) * Math.min(1.4, invZ * 0.5);

        const sx = cx + cur.x * focal * invZ + parallaxX;
        const sy = cy + cur.y * focal * invZ + parallaxY;

        // Depth-based brightness & size: starts small/dim far left, grows bright/large approaching viewer, fades out cleanly
        const depthT = Math.max(0, Math.min(1, (2.35 - cur.z) / 2.2)); // 0 far -> 1 near
        const fadeIn = Math.min(1, depthT * 2.4);
        const fadeOutNear = cur.z < 0.36 ? Math.max(0, (cur.z - 0.14) / 0.22) : 1;
        const leftEdgeFade = sx < 0 ? Math.max(0, 1 + sx / 120) : 1;
        const rightEdgeFade = sx > width ? Math.max(0, 1 - (sx - width) / 120) : 1;

        projX[i] = sx;
        projY[i] = sy;
        projAlpha[i] = Math.min(0.85, (0.14 + depthT * 0.72) * fadeIn * fadeOutNear * leftEdgeFade * rightEdgeFade);
        projSize[i] = cur.baseSize * (0.45 + Math.pow(depthT, 1.35) * 1.9);
      }

      // 1) Draw thin faint neural connection lines
      const candidateEdges: [number, number][] = [];
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodeCount; i++) {
        const ai = projAlpha[i];
        if (ai < 0.06) continue;
        const xi = projX[i];
        const yi = projY[i];
        if (xi < -80 || xi > width + 80 || yi < -80 || yi > height + 80) continue;

        for (let j = i + 1; j < nodeCount; j++) {
          const aj = projAlpha[j];
          if (aj < 0.06) continue;
          const dx = projX[j] - xi;
          const dy = projY[j] - yi;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxConnectDistSq) {
            const distRatio = 1 - Math.sqrt(distSq) / maxConnectDist;
            const lineAlpha = distRatio * Math.min(ai, aj) * 0.24;
            if (lineAlpha > 0.012) {
              ctx.strokeStyle = `rgba(217,217,217,${lineAlpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(xi, yi);
              ctx.lineTo(projX[j], projY[j]);
              ctx.stroke();

              if (!prefersReduced && distRatio > 0.25 && candidateEdges.length < 180) {
                candidateEdges.push([i, j]);
              }
            }
          }
        }
      }

      // 2) Occasionally emit subtle neuron light pulses along connection lines
      if (!prefersReduced) {
        pulseCooldown -= dt;
        const maxPulses = isMobile ? 3 : 6;
        if (pulseCooldown <= 0 && pulses.length < maxPulses && candidateEdges.length > 0) {
          const [fromIdx, toIdx] = candidateEdges[Math.floor(Math.random() * candidateEdges.length)];
          pulses.push({
            fromIdx,
            toIdx,
            progress: 0,
            speed: 0.9 + Math.random() * 0.9,
          });
          pulseCooldown = isMobile ? 0.9 + Math.random() * 1.1 : 0.45 + Math.random() * 0.65;
        }

        for (let p = pulses.length - 1; p >= 0; p--) {
          const pulse = pulses[p];
          pulse.progress += pulse.speed * dt;
          const aIdx = pulse.fromIdx;
          const bIdx = pulse.toIdx;
          const dx = projX[bIdx] - projX[aIdx];
          const dy = projY[bIdx] - projY[aIdx];
          const distSq = dx * dx + dy * dy;

          if (
            pulse.progress >= 1 ||
            distSq > maxConnectDistSq * 1.5 ||
            projAlpha[aIdx] < 0.04 ||
            projAlpha[bIdx] < 0.04
          ) {
            pulses.splice(p, 1);
            continue;
          }

          const headX = projX[aIdx] + dx * pulse.progress;
          const headY = projY[aIdx] + dy * pulse.progress;
          const tailT = Math.max(0, pulse.progress - 0.28);
          const tailX = projX[aIdx] + dx * tailT;
          const tailY = projY[aIdx] + dy * tailT;
          const fade = Math.sin(pulse.progress * Math.PI);

          const trail = ctx.createLinearGradient(tailX, tailY, headX, headY);
          trail.addColorStop(0, 'rgba(255,255,255,0)');
          trail.addColorStop(1, `rgba(255,255,255,${(fade * 0.62).toFixed(3)})`);
          ctx.strokeStyle = trail;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(headX, headY);
          ctx.stroke();

          ctx.fillStyle = `rgba(255,255,255,${(fade * 0.78).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(headX, headY, 1.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3) Draw small glowing white/grey neural dots
      for (let i = 0; i < nodeCount; i++) {
        const a = projAlpha[i];
        if (a <= 0.025) continue;
        const x = projX[i];
        const y = projY[i];
        if (x < -30 || x > width + 30 || y < -30 || y > height + 30) continue;

        const r = projSize[i];
        const shade = nodes[i].shade;

        // Soft outer halo for closer brighter nodes
        if (r > 1.65) {
          const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 3.4);
          halo.addColorStop(0, `rgba(${shade},${shade},${shade},${(a * 0.34).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(x, y, r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${shade},${shade},${shade},${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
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
    // Draw initial frame immediately (also serves as calm static frame for prefers-reduced-motion)
    drawFrame(0, 0);
    if (!prefersReduced) {
      startLoop();
    }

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
