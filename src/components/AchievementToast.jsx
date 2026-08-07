import React, { useEffect } from 'react';

// Original SVG Pixel Art Icons
const ChestIcon = () => (
  <svg width="32" height="32" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    {/* Chest Body */}
    <rect x="2" y="3" width="12" height="11" fill="#5c3a21" />
    <rect x="3" y="4" width="10" height="9" fill="#8b5a2b" />
    {/* Lid Rim */}
    <rect x="2" y="7" width="12" height="2" fill="#2c1e15" />
    {/* Lock/Latch */}
    <rect x="7" y="6" width="2" height="3" fill="#cfb53b" />
    <rect x="7" y="7" width="2" height="1" fill="#4d3d17" />
    {/* Corners */}
    <rect x="2" y="3" width="1" height="1" fill="#3c3c3c" />
    <rect x="13" y="3" width="1" height="1" fill="#3c3c3c" />
    <rect x="2" y="13" width="1" height="1" fill="#3c3c3c" />
    <rect x="13" y="13" width="1" height="1" fill="#3c3c3c" />
  </svg>
);

const GhastTearIcon = () => (
  <svg width="32" height="32" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    {/* Ghast Tear pixel art */}
    <rect x="7" y="3" width="2" height="2" fill="#a4d1d4" />
    <rect x="6" y="5" width="4" height="2" fill="#88c3c7" />
    <rect x="5" y="7" width="6" height="3" fill="#67b2b7" />
    <rect x="6" y="10" width="4" height="2" fill="#4a9ba1" />
    <rect x="7" y="12" width="2" height="2" fill="#317f85" />
    {/* Shine */}
    <rect x="7" y="7" width="1" height="1" fill="#ffffff" />
    <rect x="8" y="8" width="1" height="1" fill="#ffffff" />
  </svg>
);

const EyeOfEnderIcon = () => (
  <svg width="32" height="32" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ imageRendering: 'pixelated' }}>
    {/* Eye shape */}
    <rect x="3" y="5" width="10" height="6" fill="#1b4d3e" />
    <rect x="4" y="4" width="8" height="8" fill="#143b2f" />
    {/* Inner green-cyan eye */}
    <rect x="5" y="5" width="6" height="6" fill="#2d7f66" />
    <rect x="6" y="6" width="4" height="4" fill="#52b296" />
    {/* Pupil */}
    <rect x="7" y="5" width="2" height="6" fill="#a42a2a" />
    <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
    {/* Sparkles */}
    <rect x="11" y="3" width="1" height="1" fill="#99ffd6" />
    <rect x="3" y="11" width="1" height="1" fill="#99ffd6" />
  </svg>
);

const AchievementToast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4500); // 4.5 seconds auto-fade
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.icon) {
      case 'chest': return <ChestIcon />;
      case 'tear': return <GhastTearIcon />;
      case 'eye': return <EyeOfEnderIcon />;
      default: return <ChestIcon />;
    }
  };

  const isChallenge = toast.type === 'challenge'; // 'challenge' gets purple headers, 'advancement' gets green/yellow headers

  return (
    <div className={`mc-toast-container ${toast ? 'show' : ''}`}>
      <div className="mc-toast">
        <div className="mc-toast-icon-box">
          {getIcon()}
        </div>
        <div className="mc-toast-text-box">
          <div className={`mc-toast-type ${isChallenge ? 'challenge' : 'advancement'}`}>
            {isChallenge ? 'Challenge Complete!' : 'Advancement Made!'}
          </div>
          <div className="mc-toast-title">{toast.title}</div>
        </div>
      </div>
    </div>
  );
};

export default AchievementToast;
