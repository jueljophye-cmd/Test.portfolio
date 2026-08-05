// ============================================================
// CURSOR & CANVAS DATA PROBE ENGINE
// ============================================================

export function initCursorEngine() {
  const canvas = document.getElementById('probe-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return;

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const mouse = { x: -100, y: -100, targetX: -100, targetY: -100 };
  const particles = [];
  const MAX_PARTICLES = 25;

  class Particle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 2 + 1.5;
      this.speedX = (Math.random() - 0.5) * 1.2;
      this.speedY = (Math.random() - 0.5) * 1.2;
      this.life = 1;
      this.color = Math.random() > 0.5 ? '#a78bfa' : '#22d3ee';
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.life -= 0.03;
    }

    draw(context) {
      context.save();
      context.globalAlpha = Math.max(0, this.life);
      context.fillStyle = this.color;
      context.beginPath();
      context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }
  }

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = e.clientX;
    mouse.targetY = e.clientY;

    if (Math.random() < 0.6) {
      particles.push(new Particle(e.clientX, e.clientY));
      if (particles.length > MAX_PARTICLES) particles.shift();
    }
  });

  // Proximity LED Glow Sensor for Skill Clusters
  const clusters = document.querySelectorAll('.skill-cluster-panel');
  function checkProximity() {
    clusters.forEach((cluster) => {
      const rect = cluster.getBoundingClientRect();
      const clusterCenterX = rect.left + rect.width / 2;
      const clusterCenterY = rect.top + rect.height / 2;
      const dist = Math.hypot(mouse.x - clusterCenterX, mouse.y - clusterCenterY);

      const chips = cluster.querySelectorAll('.skill-chip');
      if (dist < 220) {
        chips.forEach((chip, index) => {
          setTimeout(() => {
            chip.classList.add('led-on');
          }, index * 40);
        });
      } else {
        chips.forEach((chip) => {
          chip.classList.remove('led-on');
        });
      }
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Smooth cursor interpolation
    mouse.x += (mouse.targetX - mouse.x) * 0.35;
    mouse.y += (mouse.targetY - mouse.y) * 0.35;

    // Draw particle trail
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      p.draw(ctx);
      if (p.life <= 0) particles.splice(i, 1);
    }

    // Draw Probe Cursor Ring & Dot
    if (mouse.x > 0 && mouse.y > 0) {
      // Outer subtle ring
      ctx.save();
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Inner glowing core dot
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#a78bfa';
      ctx.shadowColor = '#a78bfa';
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    }

    checkProximity();
    requestAnimationFrame(animate);
  }

  animate();
}

// Trigger connecting ring effect on click
export function spawnConnectingRing(x, y) {
  const ring = document.createElement('div');
  ring.className = 'connecting-ring';
  ring.style.left = `${x}px`;
  ring.style.top = `${y}px`;
  document.body.appendChild(ring);
  setTimeout(() => ring.remove(), 450);
}
