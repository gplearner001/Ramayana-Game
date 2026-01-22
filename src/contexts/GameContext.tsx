import { createContext, useContext, useState, ReactNode } from 'react';

export type GamePhase = 'story-intro' | 'gameplay' | 'victory' | 'defeat';

interface GameContextType {
  phase: GamePhase;
  setPhase: (phase: GamePhase) => void;
  score: number;
  setScore: (score: number) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<GamePhase>('story-intro');
  const [score, setScore] = useState(0);

  const resetGame = () => {
    setPhase('story-intro');
    setScore(0);
  };

  return (
    <GameContext.Provider
      value={{
        phase,
        setPhase,
        score,
        setScore,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
