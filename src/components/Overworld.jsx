import React, { useState, useEffect, useRef } from 'react';
import { useDayNight } from '../context/DayNightContext';

// Original SVG Pixel Art Chicken
const ChickenSprite = ({ isClucking }) => (
  <svg width="48" height="48" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    {/* Body (White blocky) */}
    <rect x="3" y="5" width="9" height="7" fill="#ffffff" />
    <rect x="4" y="4" width="7" height="8" fill="#ffffff" />
    <rect x="5" y="3" width="5" height="9" fill="#ffffff" />
    {/* Wing (Light grey blocky side) */}
    <rect x="6" y="6" width="4" height="3" fill="#e0e0e0" />
    {/* Beak (Yellow blocky) */}
    <rect x="11" y="4" width="2" height="2" fill="#ffaa00" />
    {/* Comb (Red blocky top/wattles) */}
    <rect x="6" y="1" width="2" height="2" fill="#dd2222" />
    <rect x="10" y="6" width="1" height="2" fill="#dd2222" />
    {/* Eyes (Black pixels) */}
    <rect x="9" y="3" width="1" height="1" fill="#000000" />
    {/* Legs/Feet (Yellow blocky bottom) */}
    <rect x="5" y="12" width="2" height="3" fill="#ffaa00" />
    <rect x="9" y="12" width="2" height="3" fill="#ffaa00" />
    {isClucking && (
      <>
        {/* Cluck particles visualizer */}
        <rect x="13" y="1" width="1" height="1" fill="#ffff55" />
        <rect x="14" y="3" width="1" height="1" fill="#ffff55" />
      </>
    )}
  </svg>
);

const EggSprite = () => (
  <svg width="24" height="24" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    <rect x="3" y="1" width="2" height="6" fill="#f0dbb7" />
    <rect x="2" y="2" width="4" height="4" fill="#f0dbb7" />
    {/* Dark outline */}
    <rect x="3" y="0" width="2" height="1" fill="#d2a679" />
    <rect x="3" y="7" width="2" height="1" fill="#d2a679" />
    <rect x="1" y="3" width="1" height="2" fill="#d2a679" />
    <rect x="6" y="3" width="1" height="2" fill="#d2a679" />
  </svg>
);

const BabyChickSprite = () => (
  <svg width="24" height="24" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    <rect x="4" y="6" width="6" height="6" fill="#ffff55" />
    <rect x="5" y="5" width="4" height="7" fill="#ffff55" />
    {/* Eyes */}
    <rect x="8" y="6" width="1" height="1" fill="#000000" />
    {/* Beak */}
    <rect x="10" y="7" width="1" height="1" fill="#ffaa00" />
    {/* Legs */}
    <rect x="5" y="12" width="1" height="2" fill="#ffaa00" />
    <rect x="8" y="12" width="1" height="2" fill="#ffaa00" />
  </svg>
);

const Overworld = ({ onAwardAchievement }) => {
  const { timeOfDay, prefersReducedMotion } = useDayNight();
  const [isClucking, setIsClucking] = useState(false);
  const [chickens, setChickens] = useState([{ id: 1, x: 200, y: 30, vx: 0.8, isBaby: false }]);
  const [eggs, setEggs] = useState([]);
  const [hasUnlockedExplorer, setHasUnlockedExplorer] = useState(false);
  const containerRef = useRef(null);

  // Random chicken walking and clucking loops
  useEffect(() => {
    if (prefersReducedMotion) return;

    const interval = setInterval(() => {
      setChickens(prev => 
        prev.map(c => {
          let nx = c.x + c.vx;
          let nvx = c.vx;
          
          // Bounce off container edges (0% to 100% boundary virtual range)
          if (nx < 20) {
            nx = 20;
            nvx = Math.abs(c.vx);
          } else if (nx > 85) {
            nx = 85;
            nvx = -Math.abs(c.vx);
          }

          // Random direction changes
          if (Math.random() < 0.05) {
            nvx = (Math.random() > 0.5 ? 1 : -1) * 0.8;
          }

          return { ...c, x: nx, vx: nvx };
        })
      );
    }, 50);

    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const handleChickenClick = (chickenId, e) => {
    e.stopPropagation();
    setIsClucking(true);
    setTimeout(() => setIsClucking(false), 600);

    // Get click coords relative to the section container
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Spawn an egg thrown up and falling down
    const newEgg = {
      id: Date.now(),
      startX: clickX,
      startY: clickY - 20,
      x: clickX,
      y: clickY - 20,
      vy: -6, // jump velocity
      vx: (Math.random() - 0.5) * 4 // random horizontal spread
    };

    setEggs(prev => [...prev, newEgg]);
  };

  // Egg physics and cracking loop
  useEffect(() => {
    if (eggs.length === 0) return;

    const physicsInterval = setInterval(() => {
      setEggs(prevEggs => {
        const nextEggs = [];
        
        prevEggs.forEach(egg => {
          const ny = egg.y + egg.vy;
          const nx = egg.x + egg.vx;
          const nvy = egg.vy + 0.4; // gravity

          // Floor is roughly at y = 50px from bottom (e.g. 250px inside container)
          const floorY = 270;

          if (ny >= floorY) {
            // Egg cracks!
            // 1 in 8 chance to spawn a baby chick
            const spawnsBaby = Math.random() < 0.25; // 25% chance for fun gameplay clucks!
            
            if (spawnsBaby) {
              setChickens(prevChicks => [
                ...prevChicks,
                {
                  id: Date.now() + Math.random(),
                  x: (nx / containerRef.current.clientWidth) * 100, // convert back to percentage
                  y: 30, // bottom baseline
                  vx: (Math.random() > 0.5 ? 1 : -1) * 0.5,
                  isBaby: true
                }
              ]);

              if (!hasUnlockedExplorer) {
                setHasUnlockedExplorer(true);
                onAwardAchievement('explorer');
              }
            }
          } else {
            nextEggs.push({
              ...egg,
              x: nx,
              y: ny,
              vy: nvy
            });
          }
        });

        return nextEggs;
      });
    }, 30);

    return () => clearInterval(physicsInterval);
  }, [eggs, onAwardAchievement, hasUnlockedExplorer]);

  return (
    <section id="about" className="mc-section mc-overworld" ref={containerRef}>
      {/* Background celestial element: Sun (Day) / Moon (Night) */}
      <div className="mc-celestial" />

      <div className="mc-hero-card">
        <div className="mc-pixel-border">
          <div className="mc-hero-header">
            <span className="mc-player-tag">JUEL JOPHY</span>
            <span className="mc-title-tag">Software Engineer in the Making</span>
          </div>

          <div className="mc-hero-body">
            <p className="mc-tagline">
              "Bridging structured data systems with modern Generative AI to build intelligent, scalable software."
            </p>
            
            <p className="mc-bio">
              Second-year Integrated MCA student, building my way toward software engineering with C, C++, and Python as my foundation. Right now I'm exploring how data systems and Generative AI fit together, one project at a time. Always up for learning something that actually sticks.
            </p>

            <div className="mc-cta-buttons">
              <a 
                href="https://drive.google.com/file/d/1A8ae5mtdxuFG0-9WCZ1QemSdLPE7v3aj/view?usp=drivesdk" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="mc-btn mc-btn-green"
              >
                [ VIEW RÉSUMÉ ]
              </a>
              <a href="#contact" className="mc-btn">
                [ CONTACT ]
              </a>
              <a 
                href="https://github.com/jueljophye-cmd" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="mc-btn"
              >
                [ GITHUB ]
              </a>
              <a 
                href="https://www.linkedin.com/in/juel-jophy-89bb4b386/" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="mc-btn"
              >
                [ LINKEDIN ]
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Chicken clicker minigame container at bottom */}
      <div className="mc-chicken-coop">
        {chickens.map(chicken => (
          <button 
            key={chicken.id}
            className={`mc-chicken ${chicken.isBaby ? 'baby' : ''}`}
            style={{ left: `${chicken.x}%` }}
            onClick={(e) => handleChickenClick(chicken.id, e)}
            aria-label="Minecraft chicken Easter Egg. Click to toss an egg."
          >
            {chicken.isBaby ? <BabyChickSprite /> : <ChickenSprite isClucking={isClucking} />}
          </button>
        ))}

        {eggs.map(egg => (
          <div 
            key={egg.id} 
            className="mc-thrown-egg"
            style={{ left: `${egg.x}px`, top: `${egg.y}px` }}
          >
            <EggSprite />
          </div>
        ))}
      </div>

      <div className="mc-floor-grass"></div>
    </section>
  );
};

export default Overworld;
