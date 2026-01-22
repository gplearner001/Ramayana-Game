import { useGame } from '../../contexts/GameContext';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { DarkForestScene } from '../scene/DarkForestScene';
import './StoryIntro.css';

const storyLines = [
  "The sacred forest once echoed with peace.",
  "Now, it trembles under the wrath of the demoness Tadaka.",
  "Her dark magic shatters holy rituals.",
  "To restore dharma, Prince Rama steps forward.",
  "The battle for the forest begins."
];

export function StoryIntro() {
  const { setPhase } = useGame();

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <Canvas>
        <PerspectiveCamera makeDefault position={[0, 2, 8]} />
        <OrbitControls
          enableZoom={false}
          autoRotate
          autoRotateSpeed={0.5}
          enablePan={false}
        />

        <DarkForestScene />
      </Canvas>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="bg-gradient-to-b from-black/90 via-black/85 to-black/90 p-12 rounded-lg max-w-3xl border border-amber-900/30 pointer-events-auto">
          <h1 className="text-5xl font-bold text-amber-500 mb-8 text-center story-title">
            Rama vs Tadaka
          </h1>

          <div className="space-y-4 mb-10">
            {storyLines.map((line, index) => (
              <p
                key={index}
                className="text-gray-200 text-lg leading-relaxed text-center story-line"
                style={{
                  animationDelay: `${index * 0.8}s`
                }}
              >
                {line}
              </p>
            ))}
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => setPhase('gameplay')}
              className="bg-amber-700 hover:bg-amber-600 text-white font-bold py-4 px-10 rounded-lg transition-all duration-300 shadow-lg hover:shadow-amber-700/50 start-button"
            >
              Start Battle
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
