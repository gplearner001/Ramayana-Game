import { useEffect } from 'react';
import { useGame } from '../../contexts/GameContext';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Text3D, Center } from '@react-three/drei';
import { Trophy } from 'lucide-react';
import { playVictorySound } from '../../utils/soundEffects';

export function Victory() {
  const { resetGame, score } = useGame();

  useEffect(() => {
    playVictorySound();
  }, []);

  return (
    <div className="relative w-full h-screen">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 2, 8]} />
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={2} />

        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[0, 3, 0]} intensity={1} color="#ffd700" />

        <Center>
          <mesh position={[0, 0, 0]} rotation={[0, Math.PI, 0]}>
            <torusGeometry args={[2, 0.3, 16, 100]} />
            <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
          </mesh>
        </Center>
      </Canvas>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="bg-black bg-opacity-80 p-12 rounded-lg max-w-2xl text-center pointer-events-auto">
          <div className="flex justify-center mb-6">
            <Trophy className="w-20 h-20 text-yellow-400" />
          </div>
          <h1 className="text-5xl font-bold text-yellow-400 mb-4">Victory!</h1>
          <p className="text-2xl text-white mb-4">Final Score: {score}</p>
          <p className="text-gray-300 mb-8">
            Congratulations! You've successfully completed the challenge.
          </p>
          <button
            onClick={resetGame}
            className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
