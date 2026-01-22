import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';

export function DarkForestScene() {
  const torus1Ref = useRef<Mesh>(null);
  const torus2Ref = useRef<Mesh>(null);
  const sphere1Ref = useRef<Mesh>(null);
  const sphere2Ref = useRef<Mesh>(null);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    if (torus1Ref.current) {
      torus1Ref.current.rotation.x = time * 0.3;
      torus1Ref.current.rotation.y = time * 0.2;
    }

    if (torus2Ref.current) {
      torus2Ref.current.rotation.x = -time * 0.2;
      torus2Ref.current.rotation.z = time * 0.3;
    }

    if (sphere1Ref.current) {
      sphere1Ref.current.position.y = Math.sin(time * 0.5) * 0.3;
    }

    if (sphere2Ref.current) {
      sphere2Ref.current.position.y = Math.cos(time * 0.5) * 0.3;
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#d97706" />
      <pointLight position={[5, 5, 5]} intensity={0.3} color="#7c2d12" />
      <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#92400e" />

      <mesh ref={torus1Ref} position={[0, 0, 0]}>
        <torusGeometry args={[2, 0.1, 16, 100]} />
        <meshStandardMaterial
          color="#d97706"
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>

      <mesh ref={torus2Ref} position={[0, 0, 0]}>
        <torusGeometry args={[2.5, 0.08, 16, 100]} />
        <meshStandardMaterial
          color="#92400e"
          wireframe
          transparent
          opacity={0.2}
        />
      </mesh>

      <mesh ref={sphere1Ref} position={[-3, 0, -2]}>
        <icosahedronGeometry args={[0.4, 1]} />
        <meshStandardMaterial
          color="#78350f"
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>

      <mesh ref={sphere2Ref} position={[3, 0, -2]}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial
          color="#854d0e"
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>

      <mesh position={[0, -1, -5]}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshStandardMaterial
          color="#451a03"
          wireframe
          transparent
          opacity={0.15}
        />
      </mesh>
    </>
  );
}
