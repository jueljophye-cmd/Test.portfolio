import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const DayNightContext = createContext();

export const useDayNight = () => useContext(DayNightContext);

export const DayNightProvider = ({ children }) => {
  const [timeOfDay, setTimeOfDay] = useState('day'); // 'day', 'sunset', 'night', 'dawn'
  const [cycleProgress, setCycleProgress] = useState(0); // 0 to 100% of cycle
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cycleDuration = 180000; // 3 minutes in ms

  useEffect(() => {
    if (prefersReducedMotion) {
      setTimeOfDay('day');
      setCycleProgress(25);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) % cycleDuration;
      const progress = (elapsed / cycleDuration) * 100;
      setCycleProgress(progress);

      // Map progress to time of day
      // 0% - 40% (72s): Day
      // 40% - 55% (27s): Sunset
      // 55% - 85% (54s): Night
      // 85% - 100% (27s): Dawn
      if (progress < 40) {
        setTimeOfDay('day');
      } else if (progress < 55) {
        setTimeOfDay('sunset');
      } else if (progress < 85) {
        setTimeOfDay('night');
      } else {
        setTimeOfDay('dawn');
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  // Starfield logic for background during night transitions
  return (
    <DayNightContext.Provider value={{ timeOfDay, cycleProgress, prefersReducedMotion }}>
      <div className={`app-time-container time-${timeOfDay}`}>
        {children}
      </div>
    </DayNightContext.Provider>
  );
};
