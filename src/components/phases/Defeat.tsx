import { useEffect } from 'react';
import { useGame } from '../../contexts/GameContext';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { XCircle } from 'lucide-react';
import { playDefeatSound } from '../../utils/soundEffects';

export function Defeat() {
  const { resetGame, score } = useGame();

  useEffect(() => {
    playDefeatSound();
  }, []);

  return (
    <div className="relative w-full h-screen">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 2, 8]} />
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={-1} />

        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} />
        <pointLight position={[0, 0, 0]} intensity={1} color="#ef4444" />

        <mesh>
          <sphereGeometry args={[1.5, 32, 32]} />
          <meshStandardMaterial
            color="#ef4444"
            wireframe
            transparent
            opacity={0.6}
          />
        </mesh>
      </Canvas>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="bg-black bg-opacity-80 p-12 rounded-lg max-w-2xl text-center pointer-events-auto">
          <div className="flex justify-center mb-6">
            <XCircle className="w-20 h-20 text-red-500" />
          </div>
          <h1 className="text-5xl font-bold text-red-500 mb-4">Game Over</h1>
          <p className="text-2xl text-white mb-4">Score: {score}</p>
          <p className="text-gray-300 mb-8">
            Don't give up! Every attempt makes you stronger.
          </p>
          <button
            onClick={resetGame}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
