import { useState, useRef } from 'react';
import { useGame } from '../../contexts/GameContext';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { GameUI } from '../ui/GameUI';
import { GameScene } from '../scene/GameScene';
import { MobileControls } from '../ui/MobileControls';
import { PlayerHandle } from '../player/Player';

export function Gameplay() {
  const { setPhase, score } = useGame();
  const [playerHealth, setPlayerHealth] = useState(100);
  const playerRef = useRef<PlayerHandle>(null);

  const handleVictory = () => {
    setPhase('victory');
  };

  const handleDefeat = () => {
    setPhase('defeat');
  };

  const handleHealthChange = (health: number) => {
    setPlayerHealth(health);
    if (health <= 0) {
      handleDefeat();
    }
  };

  const handleMobileMovement = (x: number, z: number) => {
    if (playerRef.current && 'setMobileMovement' in playerRef.current) {
      (playerRef.current as any).setMobileMovement(x, z);
    }
  };

  const handleMobileShoot = () => {
    if (playerRef.current && 'triggerMobileShoot' in playerRef.current) {
      (playerRef.current as any).triggerMobileShoot();
    }
  };

  return (
    <div className="relative w-full h-screen">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 8, 12]} />

        <GameScene
          onVictory={handleVictory}
          onDefeat={handleDefeat}
          onHealthChange={handleHealthChange}
          playerRef={playerRef}
        />
      </Canvas>

      <GameUI score={score} health={playerHealth} />
      <MobileControls onMovement={handleMobileMovement} onShoot={handleMobileShoot} />
    </div>
  );
}
