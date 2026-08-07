import React, { useEffect, useRef } from 'react';
import { useDayNight } from '../context/DayNightContext';

const Starfield = () => {
  const canvasRef = useRef(null);
  const { timeOfDay, prefersReducedMotion } = useDayNight();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let stars = [];
    const starCount = 60;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const initStars = () => {
      stars = [];
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * (canvas.height * 0.7), // only top 70% of screen
          size: Math.random() < 0.5 ? 2 : 4, // pixelated sizes (2px or 4px)
          alpha: Math.random(),
          speed: Math.random() * 0.02 + 0.005
        });
      }
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw pixelated stars
      stars.forEach(star => {
        if (!prefersReducedMotion) {
          star.alpha += star.speed;
          if (star.alpha > 1 || star.alpha < 0) {
            star.speed = -star.speed;
          }
        }
        
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, star.alpha))})`;
        ctx.fillRect(
          Math.floor(star.x / 4) * 4, // snapped to 4px virtual pixels
          Math.floor(star.y / 4) * 4, 
          star.size, 
          star.size
        );
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  // Determine star field opacity based on time of day
  let opacity = 0;
  if (timeOfDay === 'night') opacity = 0.8;
  else if (timeOfDay === 'sunset') opacity = 0.3;
  else if (timeOfDay === 'dawn') opacity = 0.2;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: -1,
        opacity: opacity,
        transition: 'opacity 2.5s ease-in-out',
        background: 'transparent'
      }}
    />
  );
};

export default Starfield;
