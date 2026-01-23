import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3 } from 'three';
import { playArrowShootSound, playPlayerDamageSound } from '../../utils/soundEffects';

interface PlayerProps {
  onPositionChange?: (position: [number, number, number]) => void;
  onHealthChange?: (health: number) => void;
  onShootArrow?: (position: Vector3, direction: Vector3) => void;
  enemyPosition?: Vector3;
  enemyId?: string;
  isEnemyAlive?: boolean;
  onTargetLockChange?: (isLocked: boolean) => void;
}

export interface PlayerHandle {
  damage: (amount: number) => void;
  getHealth: () => number;
  getPosition: () => Vector3;
  isTargetLocked: () => boolean;
  getLockedTarget: () => string | null;
}

export interface MobileInputHandle {
  setMobileMovement: (x: number, z: number) => void;
  triggerMobileShoot: () => void;
}

export const Player = forwardRef<PlayerHandle, PlayerProps>(({ onPositionChange, onHealthChange, onShootArrow, enemyPosition, enemyId, isEnemyAlive = true, onTargetLockChange }, ref) => {
  const { camera } = useThree();
  const playerRef = useRef<THREE.Mesh>(null);

  const [position, setPosition] = useState(new Vector3(0, 1, 0));
  const [velocity, setVelocity] = useState(new Vector3(0, 0, 0));
  const [health, setHealth] = useState(100);
  const [targetLocked, setTargetLocked] = useState(false);

  const keysPressed = useRef<Set<string>>(new Set());
  const mouseMovement = useRef({ x: 0, y: 0 });
  const mobileMovement = useRef({ x: 0, z: 0 });
  const rotation = useRef(0);
  const verticalAngle = useRef(0);
  const lastShootTime = useRef(0);
  const isPointerLocked = useRef(false);
  const potentialTarget = useRef<Vector3 | null>(null);
  const lockedTarget = useRef<string | null>(null);
  const playerMeshRotation = useRef(0);
  const currentPositionRef = useRef(new Vector3(0, 1, 0));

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
    getPosition: () => currentPositionRef.current.clone(),
    isTargetLocked: () => targetLocked,
    getLockedTarget: () => lockedTarget.current,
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
    rotation.current = 0;
    verticalAngle.current = 0;
    lastShootTime.current = 0;
    playerMeshRotation.current = 0;
    currentPositionRef.current.set(0, 1, 0);
    keysPressed.current.clear();
    mouseMovement.current = { x: 0, y: 0 };
    mobileMovement.current = { x: 0, z: 0 };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === 'l' && !keysPressed.current.has('l')) {
        setTargetLocked(prev => {
          if (prev) {
            // Unlock current target
            lockedTarget.current = null;
            if (onTargetLockChange) {
              onTargetLockChange(false);
            }
            return false;
          } else {
            // Try to lock onto enemy
            if (enemyPosition && enemyId && isEnemyAlive) {
              const distance = position.distanceTo(enemyPosition);
              const detectionRange = 30;

              if (distance <= detectionRange) {
                lockedTarget.current = enemyId;
                if (onTargetLockChange) {
                  onTargetLockChange(true);
                }
                return true;
              }
            }
            return false;
          }
        });
      }

      keysPressed.current.add(key);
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

    let shootDirection = new Vector3();
    const shootPosition = currentPositionRef.current.clone();
    shootPosition.y += 1.5;

    if (targetLocked && enemyPosition && lockedTarget.current === enemyId) {
      // Shoot directly at the locked target
      shootDirection.subVectors(enemyPosition, shootPosition);
    } else {
      // Calculate direction from camera position toward where camera is looking
      const lookAtDistance = 100;
      const lookAtOffset = new Vector3(
        -Math.sin(rotation.current) * lookAtDistance * Math.cos(verticalAngle.current),
        Math.sin(verticalAngle.current) * lookAtDistance,
        -Math.cos(rotation.current) * lookAtDistance * Math.cos(verticalAngle.current)
      );

      const cameraLookAtPoint = currentPositionRef.current.clone();
      cameraLookAtPoint.y += 1.5;
      cameraLookAtPoint.add(lookAtOffset);

      shootDirection.subVectors(cameraLookAtPoint, camera.position);
    }

    shootDirection.normalize();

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
    currentPositionRef.current.copy(newPosition);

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

    // Calculate where camera should look at based on mouse rotation and vertical angle
    const lookAtDistance = 10;
    const lookAtPosition = newPosition.clone();
    lookAtPosition.y += 1.5;

    // Look at enemy when locked, otherwise look in the direction of mouse rotation
    if (targetLocked && enemyPosition && lockedTarget.current === enemyId) {
      camera.lookAt(enemyPosition);
    } else {
      // Calculate look-at point based on rotation and vertical angle
      const lookAtOffset = new Vector3(
        -Math.sin(rotation.current) * lookAtDistance * Math.cos(verticalAngle.current),
        Math.sin(verticalAngle.current) * lookAtDistance,
        -Math.cos(rotation.current) * lookAtDistance * Math.cos(verticalAngle.current)
      );
      lookAtPosition.add(lookAtOffset);
      camera.lookAt(lookAtPosition);
    }

    // Enemy target detection and locking
    if (enemyPosition && enemyId && isEnemyAlive) {
      const distance = position.distanceTo(enemyPosition);
      const detectionRange = 30;

      if (targetLocked && lockedTarget.current === enemyId) {
        // Auto-unlock if enemy goes out of range
        if (distance > detectionRange) {
          lockedTarget.current = null;
          potentialTarget.current = null;
          setTargetLocked(false);
          if (onTargetLockChange) {
            onTargetLockChange(false);
          }
        } else {
          potentialTarget.current = enemyPosition.clone();
        }
      } else {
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
      }
    } else {
      // Auto-unlock if enemy dies or no longer exists
      potentialTarget.current = null;
      if (targetLocked) {
        lockedTarget.current = null;
        setTargetLocked(false);
        if (onTargetLockChange) {
          onTargetLockChange(false);
        }
      }
    }

    // Update player mesh rotation
    if (targetLocked && enemyPosition && lockedTarget.current === enemyId) {
      // Rotate player mesh toward locked target
      const toEnemy = new Vector3(
        enemyPosition.x - newPosition.x,
        0,
        enemyPosition.z - newPosition.z
      );

      // Calculate target rotation angle (Y-axis only)
      const targetRotation = Math.atan2(toEnemy.x, toEnemy.z);

      // Smooth interpolation toward target rotation
      const rotationSpeed = 5;
      const angleDiff = targetRotation - playerMeshRotation.current;

      // Normalize angle difference to [-PI, PI]
      const normalizedDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));

      playerMeshRotation.current += normalizedDiff * rotationSpeed * delta;
    } else {
      // When not locked, player mesh should face camera direction
      playerMeshRotation.current = rotation.current;
    }

    // Apply rotation to player mesh
    if (playerRef.current) {
      playerRef.current.rotation.y = playerMeshRotation.current;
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
