import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, ContactShadows, Torus, Octahedron, Icosahedron } from '@react-three/drei';
import type * as THREE from 'three';

function OrbitalSystem() {
  const groupRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.25) * 0.2 + state.pointer.x * 0.25;
      groupRef.current.rotation.x = Math.cos(t * 0.2) * 0.1 - state.pointer.y * 0.15;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.18;
      ring1Ref.current.rotation.x = 1.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.12;
      ring2Ref.current.rotation.y = 0.8;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.6}>
        {/* Central Matte Deep-Olive Core */}
        <Icosahedron args={[1.15, 0]}>
          <meshStandardMaterial
            color="#343D32"
            roughness={0.45}
            metalness={0.25}
          />
        </Icosahedron>

        {/* Champagne Gold Orbital Rings */}
        <Torus ref={ring1Ref} args={[1.9, 0.025, 16, 100]}>
          <meshStandardMaterial color="#C5A46D" metalness={0.85} roughness={0.2} />
        </Torus>
        <Torus ref={ring2Ref} args={[2.35, 0.018, 16, 100]}>
          <meshStandardMaterial color="#A3A98B" metalness={0.5} roughness={0.35} />
        </Torus>
      </Float>

      {/* Floating Tech Ecosystem Nodes */}
      <Float speed={2.2} floatIntensity={0.8}>
        <Octahedron args={[0.24]} position={[-2.2, 1.2, 0.4]}>
          <meshStandardMaterial color="#C5A46D" metalness={0.8} roughness={0.2} />
        </Octahedron>
      </Float>
      <Float speed={1.6} floatIntensity={0.7}>
        <Octahedron args={[0.2]} position={[2.3, -1.0, -0.3]}>
          <meshStandardMaterial color="#343D32" roughness={0.4} metalness={0.3} />
        </Octahedron>
      </Float>
    </group>
  );
}

export function Hero3DScene() {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-75" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} color="#F4F1E8" />
        <pointLight position={[-4, -3, 3]} intensity={0.6} color="#C5A46D" />
        <OrbitalSystem />
        <ContactShadows position={[0, -2.6, 0]} opacity={0.2} scale={8} blur={2.5} color="#343D32" />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
