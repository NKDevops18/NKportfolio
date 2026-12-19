import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 800 : 2000;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0, 15);

    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#38BDF8'), // Electric Blue
      new THREE.Color('#8B5CF6'), // Violet
      new THREE.Color('#D946EF'), // Soft Magenta
      new THREE.Color('#F472B6'), // Subtle Pink
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const angle = (i / count) * Math.PI * 12;
      const radius = 3 + (i % 9) * 1.45 + (Math.random() - 0.5) * 2.5;
      const x = Math.cos(angle) * radius + (Math.random() - 0.5) * 6;
      const y = Math.sin(angle) * radius * 0.72 + (Math.random() - 0.5) * 5;
      const z = (Math.random() - 0.5) * 18;

      positions[i3] = basePositions[i3] = x;
      positions[i3 + 1] = basePositions[i3 + 1] = y;
      positions[i3 + 2] = basePositions[i3 + 2] = z;

      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isMobile ? 0.085 : 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Delicate glowing neural connection lines
    const lineLimit = isMobile ? 140 : 280;
    const linePositions: number[] = [];
    for (let i = 0; i < lineLimit; i++) {
      for (let j = i + 1; j < lineLimit; j++) {
        const dx = basePositions[i * 3] - basePositions[j * 3];
        const dy = basePositions[i * 3 + 1] - basePositions[j * 3 + 1];
        const dz = basePositions[i * 3 + 2] - basePositions[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < 11) {
          linePositions.push(
            basePositions[i * 3], basePositions[i * 3 + 1], basePositions[i * 3 + 2],
            basePositions[j * 3], basePositions[j * 3 + 1], basePositions[j * 3 + 2]
          );
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    let scrollProgress = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let mouseX = 0;
    let mouseY = 0;

    const onScroll = () => {
      const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1);
      const currentY = window.scrollY;
      scrollVelocity = (currentY - lastScrollY) * 0.02;
      lastScrollY = currentY;
      scrollProgress = currentY / maxScroll;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!prefersReduced) {
        scrollVelocity *= 0.92;
        const expansion = 1 + scrollProgress * 0.65;
        const spiral = scrollProgress * Math.PI * 0.45;
        const posAttr = geometry.attributes.position as THREE.BufferAttribute;

        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          const bx = basePositions[i3];
          const by = basePositions[i3 + 1];
          const bz = basePositions[i3 + 2];

          const wave = Math.sin(t * 0.7 + bx * 0.35 + by * 0.35) * 0.22;
          const cosS = Math.cos(spiral * 0.2);
          const sinS = Math.sin(spiral * 0.2);

          posAttr.array[i3] = (bx * cosS - by * sinS) * expansion + mouseX * 0.45;
          posAttr.array[i3 + 1] = (bx * sinS + by * cosS) * expansion + wave + mouseY * 0.45;
          posAttr.array[i3 + 2] = bz + scrollProgress * 6.5 + scrollVelocity;
        }
        posAttr.needsUpdate = true;

        points.rotation.y = t * 0.035 + scrollProgress * 0.8 + mouseX * 0.14;
        points.rotation.x = scrollProgress * 0.3 + mouseY * 0.1;
        lines.rotation.copy(points.rotation);

        camera.position.z = 15 - scrollProgress * 4.2;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      geometry.dispose();
      material.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
