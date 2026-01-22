import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { playArrowShootSound, playPlayerDamageSound } from '../../utils/soundEffects';

interface PlayerProps {
  onPositionChange?: (position: [number, number, number]) => void;
  onHealthChange?: (health: number) => void;
  onShootArrow?: (position: Vector3, direction: Vector3) => void;
  enemyPosition?: Vector3;
}

export interface PlayerHandle {
  damage: (amount: number) => void;
  getHealth: () => number;
  getPosition: () => Vector3;
}

export interface MobileInputHandle {
  setMobileMovement: (x: number, z: number) => void;
  triggerMobileShoot: () => void;
}

export const Player = forwardRef<PlayerHandle, PlayerProps>(({ onPositionChange, onHealthChange, onShootArrow, enemyPosition }, ref) => {
  const { camera } = useThree();
  const playerRef = useRef<THREE.Mesh>(null);

  const [position, setPosition] = useState(new Vector3(0, 1, 0));
  const [velocity, setVelocity] = useState(new Vector3(0, 0, 0));
  const [health, setHealth] = useState(100);

  const keysPressed = useRef<Set<string>>(new Set());
  const mouseMovement = useRef({ x: 0, y: 0 });
  const mobileMovement = useRef({ x: 0, z: 0 });
  const rotation = useRef(0);
  const verticalAngle = useRef(0);
  const lastShootTime = useRef(0);
  const isPointerLocked = useRef(false);
  const potentialTarget = useRef<Vector3 | null>(null);

  useImperativeHandle(ref, () => ({
    damage: (amount: number) => {
      playPlayerDamageSound();
      setHealth((prev) => {
        const newHealth = Math.max(0, prev - amount);
        if (onHealthChange) {
          onHealthChange(newHealth);
        }
        return newHealth;
      });
    },
    getHealth: () => health,
    getPosition: () => position.clone(),
    setMobileMovement: (x: number, z: number) => {
      mobileMovement.current = { x, z };
    },
    triggerMobileShoot: () => {
      const now = Date.now();
      if (now - lastShootTime.current > 300) {
        shootArrow();
        lastShootTime.current = now;
      }
    },
  } as PlayerHandle & MobileInputHandle));

  useEffect(() => {
    if (onHealthChange) {
      onHealthChange(health);
    }
  }, [health, onHealthChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase());
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isPointerLocked.current) {
        mouseMovement.current.x += e.movementX;
        mouseMovement.current.y += e.movementY;
      }
    };

    const handleClick = () => {
      if (!isPointerLocked.current) {
        document.body.requestPointerLock();
      } else {
        const now = Date.now();
        if (now - lastShootTime.current > 300) {
          shootArrow();
          lastShootTime.current = now;
        }
      }
    };

    const handlePointerLockChange = () => {
      isPointerLocked.current = document.pointerLockElement === document.body;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, []);

  const shootArrow = () => {
    playArrowShootSound();

    const shootDirection = new Vector3();
    camera.getWorldDirection(shootDirection);
    shootDirection.normalize();

    const shootPosition = position.clone();
    shootPosition.y += 1.5;
    shootPosition.add(shootDirection.clone().multiplyScalar(1));

    if (onShootArrow) {
      onShootArrow(shootPosition, shootDirection);
    }
  };

  useFrame((_, delta) => {
    rotation.current -= mouseMovement.current.x * 0.002;
    verticalAngle.current = Math.max(
      -Math.PI / 3,
      Math.min(Math.PI / 3, verticalAngle.current - mouseMovement.current.y * 0.002)
    );
    mouseMovement.current.x = 0;
    mouseMovement.current.y = 0;

    const moveSpeed = 5;
    const moveDirection = new Vector3(0, 0, 0);

    if (keysPressed.current.has('w')) {
      moveDirection.z -= 1;
    }
    if (keysPressed.current.has('s')) {
      moveDirection.z += 1;
    }
    if (keysPressed.current.has('a')) {
      moveDirection.x -= 1;
    }
    if (keysPressed.current.has('d')) {
      moveDirection.x += 1;
    }

    moveDirection.x += mobileMovement.current.x;
    moveDirection.z += mobileMovement.current.z;

    if (moveDirection.length() > 0) {
      moveDirection.normalize();

      const rotatedDirection = new Vector3(
        moveDirection.x * Math.cos(rotation.current) - moveDirection.z * Math.sin(rotation.current),
        0,
        moveDirection.x * Math.sin(rotation.current) + moveDirection.z * Math.cos(rotation.current)
      );

      velocity.x = rotatedDirection.x * moveSpeed;
      velocity.z = rotatedDirection.z * moveSpeed;
    } else {
      velocity.x *= 0.9;
      velocity.z *= 0.9;
    }

    const gravity = -20;
    velocity.y += gravity * delta;

    const newPosition = position.clone();
    newPosition.x += velocity.x * delta;
    newPosition.y += velocity.y * delta;
    newPosition.z += velocity.z * delta;

    const groundLevel = 1;
    if (newPosition.y <= groundLevel) {
      newPosition.y = groundLevel;
      velocity.y = 0;
    }

    const boundary = 35;
    newPosition.x = Math.max(-boundary, Math.min(boundary, newPosition.x));
    newPosition.z = Math.max(-boundary, Math.min(boundary, newPosition.z));

    setPosition(newPosition);
    setVelocity(velocity);

    if (onPositionChange) {
      onPositionChange([newPosition.x, newPosition.y, newPosition.z]);
    }

    const cameraDistance = 8;
    const cameraHeight = 4;
    const cameraOffset = new Vector3(
      Math.sin(rotation.current) * cameraDistance,
      cameraHeight,
      Math.cos(rotation.current) * cameraDistance
    );

    camera.position.copy(newPosition.clone().add(cameraOffset));

    const lookAtPosition = newPosition.clone();
    lookAtPosition.y += 1.5;
    camera.lookAt(lookAtPosition);

    // Enemy target detection
    if (enemyPosition) {
      const distance = position.distanceTo(enemyPosition);
      const detectionRange = 30;

      if (distance <= detectionRange) {
        const forward = new Vector3();
        camera.getWorldDirection(forward);
        forward.normalize();

        const toEnemy = enemyPosition.clone().sub(position);
        toEnemy.normalize();

        const dotProduct = forward.dot(toEnemy);
        const facingThreshold = 0.5;

        if (dotProduct >= facingThreshold) {
          potentialTarget.current = enemyPosition.clone();
        } else {
          potentialTarget.current = null;
        }
      } else {
        potentialTarget.current = null;
      }
    } else {
      potentialTarget.current = null;
    }
  });

  return (
    <mesh ref={playerRef} position={[position.x, position.y, position.z]} castShadow>
      <boxGeometry args={[0.8, 2, 0.8]} />
      <meshStandardMaterial color="#4a90e2" metalness={0.3} roughness={0.7} />
    </mesh>
  );
});

Player.displayName = 'Player';
