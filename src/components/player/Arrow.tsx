import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

interface ArrowProps {
  initialPosition: Vector3;
  direction: Vector3;
  onExpire: () => void;
  onHit?: (position: Vector3) => boolean;
}

export function Arrow({ initialPosition, direction, onExpire, onHit }: ArrowProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [position, setPosition] = useState(initialPosition.clone());
  const lifetime = useRef(0);
  const speed = 30;
  const maxLifetime = 3;

  useFrame((_, delta) => {
    lifetime.current += delta;

    if (lifetime.current >= maxLifetime) {
      onExpire();
      return;
    }

    const newPosition = position.clone();
    newPosition.add(direction.clone().multiplyScalar(speed * delta));
    setPosition(newPosition);

    if (onHit && onHit(newPosition)) {
      onExpire();
      return;
    }

    if (meshRef.current) {
      const angle = Math.atan2(direction.x, direction.z);
      const verticalAngle = Math.asin(direction.y);
      meshRef.current.rotation.set(-verticalAngle, angle, 0);
    }
  });

  return (
    <mesh ref={meshRef} position={[position.x, position.y, position.z]}>
      <cylinderGeometry args={[0.05, 0.05, 1, 8]} />
      <meshStandardMaterial color="#8b4513" />

      <mesh position={[0, 0.5, 0]}>
        <coneGeometry args={[0.08, 0.2, 8]} />
        <meshStandardMaterial color="#696969" metalness={0.8} />
      </mesh>
    </mesh>
  );
}
