import React, { useEffect, useRef } from 'react';

export interface StudioBackdropProps {
  /** Whether to enable interactive golden sparks/embers */
  showEmbers?: boolean;
  /** Opacity of volumetric beams (0 to 1) */
  beamOpacity?: number;
  className?: string;
}

export const StudioBackdrop: React.FC<StudioBackdropProps> = ({
  showEmbers = true,
  beamOpacity = 1,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!showEmbers) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let cw = window.innerWidth;
    let ch = window.innerHeight;

    const handleResize = () => {
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = cw * Math.min(window.devicePixelRatio, 2);
      canvas.height = ch * Math.min(window.devicePixelRatio, 2);
      ctx.scale(Math.min(window.devicePixelRatio, 2), Math.min(window.devicePixelRatio, 2));
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Particle pool
    const PARTICLE_COUNT = 52;
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      depth: number;
      alpha: number;
      hue: number;
    }> = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const depth = Math.random() * 1.6 + 0.3;
      particles.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.4 - 0.08,
        radius: (Math.random() * 2.2 + 0.8) * depth,
        depth: depth,
        alpha: Math.random() * 0.65 + 0.2,
        hue: Math.random() > 0.18 ? 38 + Math.random() * 14 : 210, // Gold/amber with platinum sparks
      });
    }

    let clock = 0;
    const render = () => {
      clock += 0.016;
      ctx.clearRect(0, 0, cw, ch);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.y < -20) p.y = ch + 20;
        if (p.x < -20) p.x = cw + 20;
        if (p.x > cw + 20) p.x = -20;

        const currentAlpha = p.alpha * (0.65 + 0.35 * Math.sin(clock * 1.8 + i));

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 3);
        grad.addColorStop(0, `hsla(${p.hue}, 95%, 85%, ${currentAlpha})`);
        grad.addColorStop(0.4, `hsla(${p.hue}, 90%, 55%, ${currentAlpha * 0.55})`);
        grad.addColorStop(1, `hsla(${p.hue}, 90%, 40%, 0)`);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [showEmbers]);

  return (
    <div className={`fixed inset-0 pointer-events-none select-none overflow-hidden z-0 ${className}`}>
      {/* 1. Cinematic Studio Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 65% 55% at 50% 40%, rgba(55, 44, 24, 0.42) 0%, rgba(15, 18, 26, 0.72) 50%, #030407 100%),
            linear-gradient(135deg, #020305 0%, #090c12 45%, #040508 100%)
          `,
        }}
      />

      {/* 2. Diagonal Volumetric Light Beams */}
      <div
        className="absolute -inset-[25%] pointer-events-none"
        style={{
          opacity: beamOpacity,
          background: `
            linear-gradient(218deg, rgba(185, 205, 235, 0.08) 0%, rgba(160, 180, 210, 0.025) 24%, transparent 48%),
            repeating-linear-gradient(218deg, rgba(200, 220, 255, 0.022) 0px, rgba(200, 220, 255, 0.022) 40px, transparent 40px, transparent 110px)
          `,
          transform: 'rotate(-8deg)',
          filter: 'blur(24px)',
        }}
      />

      {/* 3. Golden Sparks Canvas */}
      {showEmbers && <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />}
    </div>
  );
};

export default StudioBackdrop;
