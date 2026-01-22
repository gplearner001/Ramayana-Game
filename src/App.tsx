import { GameProvider, useGame } from './contexts/GameContext';
import { StoryIntro } from './components/phases/StoryIntro';
import { Gameplay } from './components/phases/Gameplay';
import { Victory } from './components/phases/Victory';
import { Defeat } from './components/phases/Defeat';

function GameRouter() {
  const { phase } = useGame();

  switch (phase) {
    case 'story-intro':
      return <StoryIntro />;
    case 'gameplay':
      return <Gameplay />;
    case 'victory':
      return <Victory />;
    case 'defeat':
      return <Defeat />;
    default:
      return <StoryIntro />;
  }
}

function App() {
  return (
    <GameProvider>
      <GameRouter />
    </GameProvider>
  );
}

export default App;
