import React, { useState, useEffect } from 'react';

const loadingTips = [
  "Building terrain...",
  "Loading Juel.jar...",
  "Spawning chickens for the Easter Egg...",
  "Pre-generating database schemas...",
  "Preparing redstone loops...",
  "Locating diamond deposits...",
  "Feeding the server hamsters...",
  "Watering the nether portal...",
  "Optimizing query indices...",
  "Compiling experience points..."
];

const LoadingScreen = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(loadingTips[0]);

  useEffect(() => {
    // Progress increment loop
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(onComplete, 500); // Small pause at 100%
          return 100;
        }
        const step = Math.floor(Math.random() * 15) + 5;
        return Math.min(100, prev + step);
      });
    }, 200);

    // Tip rotation loop
    const tipInterval = setInterval(() => {
      setCurrentTip(loadingTips[Math.floor(Math.random() * loadingTips.length)]);
    }, 800);

    return () => {
      clearInterval(progressInterval);
      clearInterval(tipInterval);
    };
  }, [onComplete]);

  // Render segmented loading bar blocks
  const segmentCount = 10;
  const activeSegments = Math.floor((progress / 100) * segmentCount);

  return (
    <div className="mc-loading-screen">
      <div className="mc-dirt-bg"></div>
      
      <div className="mc-loading-box">
        <h1 className="mc-loading-title">GENERATING WORLD</h1>
        <p className="mc-loading-subtitle">{currentTip}</p>
        
        {/* Minecraft Segmented Loading Bar */}
        <div className="mc-loading-bar-border">
          <div className="mc-loading-bar-inner">
            {Array.from({ length: segmentCount }).map((_, idx) => (
              <div 
                key={idx}
                className={`mc-loading-bar-segment ${idx < activeSegments ? 'active' : ''}`}
              />
            ))}
          </div>
        </div>
        
        <div className="mc-loading-percentage">{progress}%</div>
      </div>

      <div className="mc-loading-footer">
        © Juel Jophy 2026. All rights reserved.
      </div>
    </div>
  );
};

export default LoadingScreen;
