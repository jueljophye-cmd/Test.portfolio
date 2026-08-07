import React, { useState, useEffect, useRef } from 'react';
import { useDayNight } from '../context/DayNightContext';

// Original SVG Pixel Art Enderman
const EndermanSprite = ({ containerRef, isScreaming, isHovered, touchPos }) => {
  const headRef = useRef(null);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMove = (clientX, clientY) => {
      if (!headRef.current) return;
      const rect = headRef.current.getBoundingClientRect();
      const headX = rect.left + rect.width / 2;
      const headY = rect.top + rect.height / 2;

      // Distance vectors
      const dx = clientX - headX;
      const dy = clientY - headY;
      const dist = Math.hypot(dx, dy);

      // Max eye offset limit (2px in virtual coordinate frame)
      const maxOffset = 2;
      if (dist > 0) {
        setEyeOffset({
          x: (dx / dist) * maxOffset,
          y: (dy / dist) * maxOffset
        });
      }
    };

    const handleMouseMove = (e) => {
      handleMove(e.clientX, e.clientY);
    };

    if (touchPos) {
      handleMove(touchPos.x, touchPos.y);
    } else {
      window.addEventListener('mousemove', handleMouseMove);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [touchPos]);

  return (
    <svg 
      width="120" 
      height="300" 
      viewBox="0 0 24 64" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      style={{ imageRendering: 'pixelated', transform: isScreaming ? 'scale(1.15)' : 'none', transition: 'transform 0.15s ease' }}
    >
      {/* Tall blocky body - Black */}
      <rect x="9" y="16" width="6" height="18" fill="#161616" />
      
      {/* Arms - Black slender */}
      <rect x="7" y="16" width="2" height="42" fill="#111111" />
      <rect x="15" y="16" width="2" height="42" fill="#111111" />
      
      {/* Legs - Black slender */}
      <rect x="9" y="34" width="2" height="30" fill="#111111" />
      <rect x="13" y="34" width="2" height="30" fill="#111111" />

      {/* Head Group */}
      <g ref={headRef}>
        <rect x="8" y="8" width="8" height="8" fill="#1a1a1a" />
        
        {/* Face plate */}
        <rect x="9" y="9" width="6" height="6" fill="#111111" />

        {/* Eyes (Glowing purple) */}
        {isScreaming ? (
          <>
            {/* Wide wide purple screaming eyes */}
            <rect x="9" y="11" width="2" height="2" fill="#ff55ff" />
            <rect x="13" y="11" width="2" height="2" fill="#ff55ff" />
            <rect x="10" y="12" width="4" height="2" fill="#dd22dd" />
          </>
        ) : (
          <g style={{ transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)` }}>
            {/* Standard horizontal purple slit eyes */}
            <rect x="9" y="12" width="2" height="1" fill="#d372d3" />
            <rect x="13" y="12" width="2" height="1" fill="#d372d3" />
            <rect x="10" y="12" width="1" height="1" fill="#ffffff" />
            <rect x="14" y="12" width="1" height="1" fill="#ffffff" />
          </g>
        )}
      </g>
    </svg>
  );
};

const End = ({ onAwardAchievement }) => {
  const { prefersReducedMotion } = useDayNight();
  const [isScreaming, setIsScreaming] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [copystate, setCopystate] = useState('Copy Email');
  const [isPinging, setIsPinging] = useState(false);
  const [pingRows, setPingRows] = useState([]);
  const [showEndpoints, setShowEndpoints] = useState(false);
  const [touchPos, setTouchPos] = useState(null);
  
  const endSectionRef = useRef(null);

  // Simulated ping sequence on intersecting scroll
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !isPinging) {
          setIsPinging(true);
          runPingSequence();
        }
      });
    }, { threshold: 0.15 });

    if (endSectionRef.current) observer.observe(endSectionRef.current);
    return () => observer.disconnect();
  }, [isPinging]);

  const runPingSequence = async () => {
    if (prefersReducedMotion) {
      setPingRows([
        "64 bytes from juel.console: icmp_seq=1 ttl=64 time=12.4 ms",
        "64 bytes from juel.console: icmp_seq=2 ttl=64 time=8.1 ms",
        "--- juel.console ping statistics ---",
        "3 packets transmitted, 3 received, 0% packet loss, time 2004ms"
      ]);
      setShowEndpoints(true);
      return;
    }

    const lines = [
      "Connecting to juel.jar socket...",
      "64 bytes from juel.console: icmp_seq=1 ttl=64 time=12.4 ms",
      "64 bytes from juel.console: icmp_seq=2 ttl=64 time=8.1 ms",
      "Connection stable. Port open.",
      "--- juel.console ping statistics ---",
      "3 packets transmitted, 3 received, 0% packet loss"
    ];

    for (let i = 0; i < lines.length; i++) {
      await new Promise(r => setTimeout(r, 600));
      setPingRows(prev => [...prev, lines[i]]);
    }

    setShowEndpoints(true);
  };

  const handleEndermanClick = () => {
    if (isScreaming) return;
    setIsScreaming(true);
    
    if (!prefersReducedMotion) {
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), 500);
    }

    setTimeout(() => {
      setIsScreaming(false);
      // Teleportation effect: move it elsewhere (handled naturally by re-render or random positioning)
    }, 1500);
  };

  // Touch handlers for mobile fallback
  const handleTouchStart = (e) => {
    const touch = e.touches[0];
    setTouchPos({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e) => {
    const touch = e.touches[0];
    setTouchPos({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = () => {
    setTouchPos(null);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText("jueljophy@gmail.com").then(() => {
      setCopystate('Copied ✓');
      onAwardAchievement('end'); // unlocks eye of ender
      setTimeout(() => setCopystate('Copy Email'), 2000);
    });
  };

  return (
    <section 
      id="contact" 
      className={`mc-section mc-end ${screenShake ? 'screen-shake' : ''}`}
      ref={endSectionRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mc-void-bg"></div>

      {/* Enderman silhouettes standing in the background */}
      <div 
        className={`mc-enderman-wrapper ${isScreaming ? 'screaming' : ''}`}
        onClick={handleEndermanClick}
        aria-label="Minecraft Enderman Mob. Click to interact."
      >
        <EndermanSprite isScreaming={isScreaming} touchPos={touchPos} />
      </div>

      <div className="mc-end-grid">
        
        {/* Terminal Ping Socket */}
        <div className="mc-end-terminal">
          <div className="mc-pixel-border-dark">
            <div className="mc-terminal-top">
              <span>bash - Juel@Connect</span>
            </div>
            
            <div className="mc-terminal-body">
              <div className="mc-term-line">
                <span className="mc-prompt">$</span> ping juel --connect
              </div>
              
              <div className="mc-term-logs">
                {pingRows.map((row, idx) => (
                  <div key={idx} className="mc-log-row">&gt; {row}</div>
                ))}
              </div>

              {showEndpoints && (
                <div className="mc-endpoints-fade-in">
                  <div className="mc-endpoints-title">CHOOSE CONNECTION GATEWAY:</div>
                  <div className="mc-endpoints-buttons">
                    <button onClick={handleCopyEmail} className="mc-btn">
                      [ {copystate} ]
                    </button>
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

                  <div className="mc-resume-download-box">
                    <a 
                      href="https://drive.google.com/file/d/1A8ae5mtdxuFG0-9WCZ1QemSdLPE7v3aj/view?usp=drivesdk" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="mc-btn mc-btn-green mc-resume-btn"
                    >
                      <span className="mc-charge-bar"></span>
                      <span className="mc-btn-text">[ DOWNLOAD RÉSUMÉ ]</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Narrative / End Poem Section */}
        <div className="mc-end-poem-card">
          <div className="mc-pixel-border-dark">
            <div className="mc-poem-title">THE END POEM</div>
            <p className="mc-poem-line">
              "And the player was Juel, and the code was his world. He woke from the long dream of compilation errors to find himself standing in front of a new screen. Build complete. GG."
            </p>
          </div>
        </div>

      </div>

      {/* Footer / Credits tribute */}
      <footer className="mc-footer">
        <p className="mc-credits-text">
          © 2026 Juel Jophy. Inspired by Minecraft. This is an independent fan tribute portfolio, unaffiliated with and not endorsed by Mojang Synergies AB or Microsoft.
        </p>
      </footer>
    </section>
  );
};

export default End;
