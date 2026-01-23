import { useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

interface TadakaProps {
  playerPosition: Vector3;
  onPlayerDamage: (amount: number) => void;
  onDeath?: () => void;
  onPositionChange?: (position: [number, number, number]) => void;
  isTargetLocked?: boolean;
}

export interface TadakaHandle {
  takeDamage: (amount: number) => void;
  getHealth: () => number;
  getPosition: () => Vector3;
  getMesh: () => THREE.Mesh | null;
}

type AIState = 'idle' | 'chase' | 'attack';

export const Tadaka = forwardRef<TadakaHandle, TadakaProps>(
  ({ playerPosition, onPlayerDamage, onDeath, onPositionChange, isTargetLocked = false }, ref) => {
    const meshRef = useRef<THREE.Mesh>(null);

    const [position, setPosition] = useState(new Vector3(15, 1.5, 15));
    const [health, setHealth] = useState(100);
    const [aiState, setAIState] = useState<AIState>('idle');

    const lastAttackTime = useRef(0);
    const attackCooldown = 1.5;
    const detectionRange = 20;
    const attackRange = 3;
    const moveSpeed = 3;
    const attackDamage = 10;

    useImperativeHandle(ref, () => ({
      takeDamage: (amount: number) => {
        setHealth((prev) => {
          const newHealth = Math.max(0, prev - amount);
          if (newHealth <= 0 && onDeath) {
            onDeath();
          }
          return newHealth;
        });
      },
      getHealth: () => health,
      getPosition: () => position.clone(),
      getMesh: () => meshRef.current,
    }));

    useFrame((state, delta) => {
      if (health <= 0) return;

      const distanceToPlayer = position.distanceTo(playerPosition);

      if (distanceToPlayer <= attackRange) {
        setAIState('attack');

        const currentTime = state.clock.elapsedTime;
        if (currentTime - lastAttackTime.current >= attackCooldown) {
          onPlayerDamage(attackDamage);
          lastAttackTime.current = currentTime;
        }
      } else if (distanceToPlayer <= detectionRange) {
        setAIState('chase');

        const direction = new Vector3()
          .subVectors(playerPosition, position)
          .normalize();

        const newPosition = position.clone();
        newPosition.x += direction.x * moveSpeed * delta;
        newPosition.z += direction.z * moveSpeed * delta;

        const boundary = 35;
        newPosition.x = Math.max(-boundary, Math.min(boundary, newPosition.x));
        newPosition.z = Math.max(-boundary, Math.min(boundary, newPosition.z));

        setPosition(newPosition);

        if (onPositionChange) {
          onPositionChange([newPosition.x, newPosition.y, newPosition.z]);
        }

        if (meshRef.current) {
          const angle = Math.atan2(direction.x, direction.z);
          meshRef.current.rotation.y = angle;
        }
      } else {
        setAIState('idle');
      }

      if (meshRef.current && aiState === 'idle') {
        meshRef.current.rotation.y += delta * 0.5;
      }
    });

    if (health <= 0) {
      return null;
    }

    const stateColors = {
      idle: '#8b0000',
      chase: '#dc143c',
      attack: '#ff0000',
    };

    return (
      <group>
        <mesh
          ref={meshRef}
          position={[position.x, position.y, position.z]}
          castShadow
        >
          <coneGeometry args={[1, 3, 8]} />
          <meshStandardMaterial
            color={stateColors[aiState]}
            metalness={0.6}
            roughness={0.3}
            emissive={stateColors[aiState]}
            emissiveIntensity={aiState === 'attack' ? 0.5 : 0.2}
          />
        </mesh>

        <mesh position={[position.x, position.y + 2, position.z]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial
            color="#ff4500"
            emissive="#ff4500"
            emissiveIntensity={0.8}
          />
        </mesh>

        {isTargetLocked && (
          <mesh position={[position.x, position.y, position.z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2, 0.1, 16, 32]} />
            <meshStandardMaterial
              color="#ffff00"
              emissive="#ffff00"
              emissiveIntensity={0.8}
              transparent
              opacity={0.7}
            />
          </mesh>
        )}

        {aiState !== 'idle' && (
          <pointLight
            position={[position.x, position.y + 1, position.z]}
            intensity={aiState === 'attack' ? 2 : 1}
            color="#ff0000"
            distance={10}
          />
        )}
      </group>
    );
  }
);

Tadaka.displayName = 'Tadaka';
