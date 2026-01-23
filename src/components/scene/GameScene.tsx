import { useRef, useState } from 'react';
import { Vector3, Raycaster } from 'three';
import { Forest } from './Forest';
import { Player, PlayerHandle } from '../player/Player';
import { Tadaka, TadakaHandle } from '../enemies/Tadaka';
import { Arrow } from '../player/Arrow';
import { useGame } from '../../contexts/GameContext';
import { playEnemyHitSound } from '../../utils/soundEffects';

interface GameSceneProps {
  onVictory: () => void;
  onDefeat: () => void;
  onHealthChange?: (health: number) => void;
  onTargetLockChange?: (isLocked: boolean) => void;
  playerRef?: React.Ref<PlayerHandle>;
}

interface ArrowData {
  id: number;
  position: Vector3;
  direction: Vector3;
}

export function GameScene({ onVictory, onDefeat, onHealthChange, onTargetLockChange, playerRef: externalPlayerRef }: GameSceneProps) {
  const { score, setScore } = useGame();
  const internalPlayerRef = useRef<PlayerHandle>(null);
  const playerRef = externalPlayerRef || internalPlayerRef;
  const tadakaRef = useRef<TadakaHandle>(null);
  const [playerPosition, setPlayerPosition] = useState(new Vector3(0, 1, 0));
  const [tadakaPosition, setTadakaPosition] = useState(new Vector3(15, 1.5, 15));
  const [isTadakaAlive, setIsTadakaAlive] = useState(true);
  const [isTargetLocked, setIsTargetLocked] = useState(false);
  const [arrows, setArrows] = useState<ArrowData[]>([]);
  const nextArrowId = useRef(0);
  const TADAKA_ID = 'tadaka-boss';

  const handlePlayerPositionChange = (pos: [number, number, number]) => {
    setPlayerPosition(new Vector3(pos[0], pos[1], pos[2]));
  };

  const handleTadakaPositionChange = (pos: [number, number, number]) => {
    setTadakaPosition(new Vector3(pos[0], pos[1], pos[2]));
  };

  const handlePlayerDamage = (amount: number) => {
    if (playerRef.current) {
      playerRef.current.damage(amount);
    }
  };

  const handleTadakaDeath = () => {
    setIsTadakaAlive(false);
    onVictory();
  };

  const handleTargetLockChange = (isLocked: boolean) => {
    setIsTargetLocked(isLocked);
    if (onTargetLockChange) {
      onTargetLockChange(isLocked);
    }
  };

  const handleShootArrow = (position: Vector3, direction: Vector3) => {
    const arrowId = nextArrowId.current++;
    setArrows(prev => [...prev, { id: arrowId, position: position.clone(), direction: direction.clone() }]);
  };

  const removeArrow = (arrowId: number) => {
    setArrows(prev => prev.filter(arrow => arrow.id !== arrowId));
  };

  const checkArrowHit = (arrowPosition: Vector3): boolean => {
    if (!tadakaRef.current) return false;

    const tadakaMesh = tadakaRef.current.getMesh();
    if (!tadakaMesh) return false;

    const tadakaPosition = tadakaRef.current.getPosition();
    const distance = arrowPosition.distanceTo(tadakaPosition);

    if (distance < 1.5) {
      playEnemyHitSound();
      tadakaRef.current.takeDamage(20);
      setScore(score + 10);
      return true;
    }

    return false;
  };

  return (
    <>
      <fog attach="fog" args={[0x2a3a3a, 10, 100]} />
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[10, 15, 5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />

      <Forest />

      <Player
        ref={playerRef}
        onHealthChange={onHealthChange}
        onPositionChange={handlePlayerPositionChange}
        onShootArrow={handleShootArrow}
        onTargetLockChange={handleTargetLockChange}
        enemyPosition={tadakaPosition}
        enemyId={TADAKA_ID}
        isEnemyAlive={isTadakaAlive}
      />

      <Tadaka
        ref={tadakaRef}
        playerPosition={playerPosition}
        onPlayerDamage={handlePlayerDamage}
        onDeath={handleTadakaDeath}
        onPositionChange={handleTadakaPositionChange}
        isTargetLocked={isTargetLocked}
      />

      {arrows.map((arrow) => (
        <Arrow
          key={arrow.id}
          initialPosition={arrow.position}
          direction={arrow.direction}
          onExpire={() => removeArrow(arrow.id)}
          onHit={checkArrowHit}
        />
      ))}
    </>
  );
}
