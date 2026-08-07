import React, { useState, useEffect, useRef } from 'react';
import { useDayNight } from '../context/DayNightContext';

// Original SVG Pixel Art Ghast
const GhastSprite = ({ isAngry, isDamaged, isDead }) => {
  if (isDead) return null;

  return (
    <svg width="96" height="96" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
      {/* Body - Pale grey-white */}
      <rect x="2" y="1" width="12" height="11" fill={isDamaged ? '#ff5555' : '#eaeaea'} />
      <rect x="3" y="2" width="10" height="9" fill={isDamaged ? '#ff3333' : '#f9f9f9'} />
      
      {/* Eyes */}
      {isAngry ? (
        <>
          {/* Angry red eyes */}
          <rect x="4" y="5" width="2" height="1" fill="#dd2222" />
          <rect x="10" y="5" width="2" height="1" fill="#dd2222" />
          {/* Mouth - open red */}
          <rect x="7" y="8" width="2" height="2" fill="#dd2222" />
        </>
      ) : (
        <>
          {/* Half-closed grey eyes */}
          <rect x="4" y="5" width="2" height="1" fill="#777777" />
          <rect x="10" y="5" width="2" height="1" fill="#777777" />
          <rect x="5" y="6" width="1" height="1" fill="#ffffff" />
          <rect x="11" y="6" width="1" height="1" fill="#ffffff" />
          {/* Closed mouth */}
          <rect x="7" y="9" width="2" height="1" fill="#777777" />
        </>
      )}

      {/* Tentacles (dangling from bottom) */}
      <rect x="3" y="12" width="1" height="3" fill="#eaeaea" />
      <rect x="5" y="12" width="1" height="4" fill="#f9f9f9" />
      <rect x="7" y="12" width="2" height="3" fill="#eaeaea" />
      <rect x="10" y="12" width="1" height="4" fill="#f9f9f9" />
      <rect x="12" y="12" width="1" height="3" fill="#eaeaea" />
    </svg>
  );
};

// Hearts indicating Ghast health
const HeartIcon = ({ active }) => (
  <svg width="20" height="20" viewBox="0 0 9 9" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated', marginRight: '4px' }}>
    <rect x="1" y="1" width="7" height="6" fill={active ? '#dd2222' : '#2b2b2b'} />
    <rect x="2" y="0" width="2" height="8" fill={active ? '#dd2222' : '#2b2b2b'} />
    <rect x="5" y="0" width="2" height="8" fill={active ? '#dd2222' : '#2b2b2b'} />
    <rect x="3" y="7" width="3" height="1" fill={active ? '#dd2222' : '#2b2b2b'} />
    <rect x="4" y="8" width="1" height="1" fill={active ? '#dd2222' : '#2b2b2b'} />
    {/* Highlights for active red hearts */}
    {active && <rect x="2" y="1" width="1" height="1" fill="#ff7777" />}
  </svg>
);

const GhastFireball = () => (
  <svg width="24" height="24" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    <rect x="2" y="2" width="4" height="4" fill="#ffaa00" />
    <rect x="3" y="1" width="2" height="6" fill="#ff5500" />
    <rect x="1" y="3" width="6" height="2" fill="#ff5500" />
    <rect x="3" y="3" width="2" height="2" fill="#ffff55" />
  </svg>
);

const Nether = ({ onAwardAchievement }) => {
  const { prefersReducedMotion } = useDayNight();
  const [ghastHP, setGhastHP] = useState(3);
  const [isAngry, setIsAngry] = useState(false);
  const [isDamaged, setIsDamaged] = useState(false);
  const [isDead, setIsDead] = useState(false);
  
  // Fireball state
  const [fireballs, setFireballs] = useState([]);
  const containerRef = useRef(null);

  // Periodic fireball shooter
  useEffect(() => {
    if (isDead || prefersReducedMotion) return;

    const shootInterval = setInterval(() => {
      setIsAngry(true);
      
      // Shoot fireball after 600ms of warning facial expressions
      setTimeout(() => {
        if (isDead) return;
        setIsAngry(false);

        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          // Spawn fireball at the top-right near the Ghast coordinates
          const targetX = rect.width - 150;
          const targetY = 120;
          
          setFireballs(prev => [
            ...prev,
            {
              id: Date.now() + Math.random(),
              x: targetX,
              y: targetY,
              vx: -4, // travelling left
              vy: 0,
              isDeflected: false
            }
          ]);
        }
      }, 600);

    }, 5000); // Shoot every 5s

    return () => clearInterval(shootInterval);
  }, [isDead, prefersReducedMotion]);

  // Fireball physics loop
  useEffect(() => {
    if (fireballs.length === 0) return;

    const interval = setInterval(() => {
      setFireballs(prev => {
        const next = [];

        prev.forEach(fb => {
          const nx = fb.x + fb.vx;
          
          // Collision box parameters
          const containerWidth = containerRef.current?.clientWidth || 800;
          const ghastXBoundary = containerWidth - 160;

          if (fb.isDeflected && nx >= ghastXBoundary) {
            // Hit the Ghast!
            setGhastHP(hp => {
              const nextHP = hp - 1;
              setIsDamaged(true);
              setTimeout(() => setIsDamaged(false), 500);

              if (nextHP <= 0) {
                setIsDead(true);
                onAwardAchievement('ghast');
              }
              return nextHP;
            });
            // Fireball explodes and vanishes
          } else if (!fb.isDeflected && nx <= 20) {
            // Reached left side without deflection, vanishes
          } else {
            next.push({ ...fb, x: nx });
          }
        });

        return next;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [fireballs, onAwardAchievement]);

  const handleDeflection = (id, e) => {
    e.stopPropagation();
    setFireballs(prev => 
      prev.map(fb => {
        if (fb.id === id) {
          return {
            ...fb,
            vx: 8, // fast return vector
            isDeflected: true
          };
        }
        return fb;
      })
    );
  };

  const handleRespawn = () => {
    setGhastHP(3);
    setIsDead(false);
  };

  const skills = [
    "C", "C++", "Python", 
    "Data Structures & Algorithms", 
    "OOP", "Git/GitHub", 
    "AI-assisted development tools"
  ];

  return (
    <section id="skills" className="mc-section mc-nether" ref={containerRef}>
      <div className="mc-lava-bg"></div>

      <div className="mc-nether-grid">
        {/* Left Column: Projects & Inventory Skills */}
        <div className="mc-nether-left">
          
          {/* Projects Card Stack */}
          <div className="mc-nether-title">RUNNING PROCESSES (PROJECTS)</div>
          <div className="mc-projects-stack">
            
            {/* Project 1 */}
            <div className="mc-project-card">
              <div className="mc-pixel-border-dark">
                <h3 className="mc-project-title">Employee Record Management System</h3>
                <p className="mc-project-desc">
                  Designed a robust C program managing employee structures; features add, update, search, and delete functions utilizing file-based storage to persist corporate data securely.
                </p>
                <div className="mc-project-meta">
                  <span className="mc-stack-tag">Stack: C, File I/O</span>
                  <a 
                    href="https://github.com/jueljophye-cmd/Employee-Record-System" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="mc-project-link"
                  >
                    [ repo ]
                  </a>
                </div>
              </div>
            </div>

            {/* Project 2 */}
            <div className="mc-project-card">
              <div className="mc-pixel-border-dark">
                <h3 className="mc-project-title">Personal Portfolio Website</h3>
                <p className="mc-project-desc">
                  Built and deployed an early portfolio site end-to-end, from design to GitHub Pages deployment.
                </p>
                <div className="mc-project-meta">
                  <span className="mc-stack-tag">Stack: HTML5, CSS3, JavaScript, GitHub Pages</span>
                  <a 
                    href="https://github.com/jueljophye-cmd/jueljophye-cmd.github.io" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="mc-project-link"
                  >
                    [ repo ]
                  </a>
                </div>
              </div>
            </div>

            {/* Project 3: Placeholder */}
            <div className="mc-project-card placeholder">
              <div className="mc-pixel-border-dark dashed">
                <h3 className="mc-project-title">Currently Building...</h3>
                <p className="mc-project-desc">
                  Developing Python-based Generative AI workflows, automated LLM orchestration, and intelligent system pipelines.
                </p>
                <div className="mc-project-meta">
                  <span className="mc-stack-tag-dim">Stack: Python, GenAI</span>
                  <span className="mc-lock-tag">[ in progress ]</span>
                </div>
              </div>
            </div>

          </div>

          {/* Minecraft Inventory Style Skills Board */}
          <div className="mc-inventory-section">
            <div className="mc-inventory-title">INVENTORY (SKILLS)</div>
            <div className="mc-inventory-grid">
              {skills.map((skill, index) => (
                <div key={index} className="mc-inventory-slot" title={skill}>
                  <span className="mc-inventory-text">{skill}</span>
                </div>
              ))}
              {/* Fill remaining slots for realistic 3x9 or 2x9 grid representation */}
              {Array.from({ length: 9 - (skills.length % 9) }).map((_, idx) => (
                <div key={idx} className="mc-inventory-slot empty" aria-hidden="true" />
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Defeat the Ghast Minigame Console */}
        <div className="mc-nether-right">
          <div className="mc-ghast-minigame-card">
            <div className="mc-pixel-border-dark">
              <div className="mc-minigame-header">
                <span>BOSS: GHAST</span>
                <div className="mc-boss-hp">
                  <HeartIcon active={ghastHP >= 1} />
                  <HeartIcon active={ghastHP >= 2} />
                  <HeartIcon active={ghastHP >= 3} />
                </div>
              </div>

              <div className="mc-ghast-viewport">
                {isDead ? (
                  <div className="mc-ghast-death-screen">
                    <div className="mc-death-msg">GHAST DEFEATED</div>
                    <button onClick={handleRespawn} className="mc-btn mc-btn-green">
                      [ RESPAWN ]
                    </button>
                  </div>
                ) : (
                  <div className="mc-ghast-container">
                    <GhastSprite isAngry={isAngry} isDamaged={isDamaged} isDead={isDead} />
                  </div>
                )}

                {/* Animated Flying Fireballs */}
                {fireballs.map(fb => (
                  <button
                    key={fb.id}
                    className="mc-fireball-btn"
                    style={{ left: `${fb.x}px`, top: `${fb.y}px` }}
                    onClick={(e) => handleDeflection(fb.id, e)}
                    aria-label="Click fireball to deflect it back to the Ghast"
                  >
                    <GhastFireball />
                  </button>
                ))}
              </div>
              <p className="mc-minigame-instructions">
                Deflect fireballs back by clicking them before they escape!
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Nether;
