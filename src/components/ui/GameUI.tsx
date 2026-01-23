interface GameUIProps {
  score: number;
  health?: number;
  isTargetLocked?: boolean;
}

export function GameUI({ score, health = 100, isTargetLocked = false }: GameUIProps) {
  const healthColor = health > 60 ? 'text-green-400' : health > 30 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="absolute top-0 left-0 right-0 p-6 pointer-events-none">
      <div className="flex justify-between items-start">
        <div className="space-y-3">
          <div className="bg-black bg-opacity-70 px-6 py-3 rounded-lg">
            <p className="text-white text-xl font-bold">Score: {score}</p>
          </div>
          <div className="bg-black bg-opacity-70 px-6 py-3 rounded-lg">
            <p className={`text-xl font-bold ${healthColor}`}>Health: {health}</p>
          </div>
          {isTargetLocked && (
            <div className="bg-red-900 bg-opacity-80 px-6 py-3 rounded-lg border-2 border-red-500">
              <p className="text-red-300 text-xl font-bold">TARGET LOCKED</p>
            </div>
          )}
        </div>

        <div className="bg-black bg-opacity-70 px-6 py-3 rounded-lg">
          <p className="text-gray-300 text-sm">WASD: Move</p>
          <p className="text-gray-300 text-sm">Mouse: Look</p>
          <p className="text-gray-300 text-sm">Click: Shoot</p>
          <p className="text-gray-300 text-sm">L: Lock Target</p>
        </div>
      </div>
    </div>
  );
}
