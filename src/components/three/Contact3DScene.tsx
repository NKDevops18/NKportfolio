import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Torus, Octahedron } from '@react-three/drei';
import type * as THREE from 'three';

function ContactSculpture() {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ringRef.current) {
      ringRef.current.rotation.x = Math.sin(t * 0.3) * 0.4 + 0.6;
      ringRef.current.rotation.y = t * 0.25;
    }
  });

  return (
    <Float speed={1.5} floatIntensity={0.5}>
      <Torus ref={ringRef} args={[1.3, 0.06, 20, 90]}>
        <meshStandardMaterial color="#C5A46D" metalness={0.85} roughness={0.2} />
      </Torus>
      <Octahedron args={[0.35]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#343D32" roughness={0.4} metalness={0.3} />
      </Octahedron>
    </Float>
  );
}

export function Contact3DScene() {
  return (
    <div className="h-56 w-full pointer-events-none" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.2], fov: 45 }} gl={{ alpha: true }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 4, 4]} intensity={1.2} color="#F4F1E8" />
        <ContactSculpture />
      </Canvas>
    </div>
  );
}
