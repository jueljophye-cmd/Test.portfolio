import React, { useState } from 'react';
import { DayNightProvider } from './context/DayNightContext';
import Starfield from './components/Starfield';
import LoadingScreen from './components/LoadingScreen';
import Overworld from './components/Overworld';
import Nether from './components/Nether';
import End from './components/End';
import AchievementToast from './components/AchievementToast';

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeToast, setActiveToast] = useState(null);
  const [unlocked, setUnlocked] = useState({ explorer: false, ghast: false });

  const awardAchievement = (id) => {
    if (unlocked[id]) return; // avoid double trigger
    
    setUnlocked(prev => ({ ...prev, [id]: true }));

    if (id === 'explorer') {
      setActiveToast({
        title: 'Overworld Explorer',
        icon: 'chest',
        type: 'advancement'
      });
    } else if (id === 'ghast') {
      setActiveToast({
        title: 'Return to Sender',
        icon: 'tear',
        type: 'challenge'
      });
    }
  };

  return (
    <DayNightProvider>
      {isLoading ? (
        <LoadingScreen onComplete={() => setIsLoading(false)} />
      ) : (
        <div className="mc-portfolio-root">
          {/* Background Starfield */}
          <Starfield />
          
          {/* Sections */}
          <Overworld onAwardAchievement={awardAchievement} />
          <Nether onAwardAchievement={awardAchievement} />
          <End onAwardAchievement={awardAchievement} />

          {/* Achievement popup */}
          <AchievementToast toast={activeToast} onClose={() => setActiveToast(null)} />
        </div>
      )}
    </DayNightProvider>
  );
};

export default App;
