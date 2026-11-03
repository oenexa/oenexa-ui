import React, { useEffect, useRef, useState, useCallback } from 'react';

export interface CinematicLogoProps {
  /** Height or container style override */
  className?: string;
  /** Whether to show the bottom interactive HUD controls */
  showControls?: boolean;
  /** Scale factor (e.g. 0.85 for hero embed) */
  scale?: number;
}

export const CinematicLogo: React.FC<CinematicLogoProps> = ({
  className = '',
  showControls = true,
  scale = 1,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [depthMultiplier, setDepthMultiplier] = useState(1.0);

  // Physics refs
  const physicsRef = useRef({
    targetRotX: 4,
    targetRotY: -8,
    currentRotX: 4,
    currentRotY: -8,
    velX: 0,
    velY: 0,
    targetScale: 1,
    currentScale: 1,
    scaleVel: 0,
    isPointerDown: false,
    lastInteractionTime: performance.now(),
    pulseIntensity: 0,
    clock: 0,
  });

  // Unique ID for SVG definitions
  const idPrefix = 'cinematic-ox';

  // Trigger tactile energy shockwave
  const triggerPulse = useCallback((clientX?: number, clientY?: number) => {
    const physics = physicsRef.current;
    physics.scaleVel = -0.065;
    physics.pulseIntensity = 1.0;

    const canvas = fxCanvasRef.current;
    if (canvas && clientX !== undefined && clientY !== undefined) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      // We trigger shockwaves in the canvas loop
      (canvas as any)._spawnShockwave?.(x, y);
    }
  }, []);

  // Pointer move handler
  const handlePointerMove = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const normX = ((clientX - rect.left) / rect.width - 0.5) * 2;
      const normY = ((clientY - rect.top) / rect.height - 0.5) * 2;

      const physics = physicsRef.current;
      physics.targetRotX = -normY * 22;
      physics.targetRotY = normX * 28;
      physics.lastInteractionTime = performance.now();

      // Specular sheen tracking
      const pctX = Math.round(((clientX - rect.left) / rect.width) * 100);
      const pctY = Math.round(((clientY - rect.top) / rect.height) * 100);
      container.style.setProperty('--pointer-x', `${pctX}%`);
      container.style.setProperty('--pointer-y', `${pctY}%`);
    },
    []
  );

  useEffect(() => {
    const rig = rigRef.current;
    const canvas = fxCanvasRef.current;
    if (!rig) return;

    let animId: number;
    const physics = physicsRef.current;

    // Canvas particle engine
    let ctx: CanvasRenderingContext2D | null = null;
    let cw = 0;
    let ch = 0;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      depth: number;
      alpha: number;
      hue: number;
      life: number | null;
      decay: number;
    }> = [];

    const shockwaves: Array<{
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
    }> = [];

    if (canvas) {
      ctx = canvas.getContext('2d');
      const handleResize = () => {
        if (!canvas) return;
        cw = canvas.clientWidth;
        ch = canvas.clientHeight;
        canvas.width = cw * Math.min(window.devicePixelRatio, 2);
        canvas.height = ch * Math.min(window.devicePixelRatio, 2);
        if (ctx) ctx.scale(Math.min(window.devicePixelRatio, 2), Math.min(window.devicePixelRatio, 2));
      };
      handleResize();
      window.addEventListener('resize', handleResize);

      // Create initial particles
      for (let i = 0; i < 38; i++) {
        const depth = Math.random() * 1.6 + 0.4;
        particles.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -Math.random() * 0.4 - 0.1,
          radius: (Math.random() * 2 + 0.8) * depth,
          depth: depth,
          alpha: Math.random() * 0.65 + 0.25,
          hue: Math.random() > 0.2 ? 38 + Math.random() * 14 : 210,
          life: null,
          decay: 0,
        });
      }

      (canvas as any)._spawnShockwave = (x: number, y: number) => {
        shockwaves.push({
          x,
          y,
          radius: 10,
          maxRadius: Math.max(cw, ch) * 0.45,
          alpha: 0.75,
        });
        for (let i = 0; i < 18; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 4.5 + 1.2;
          particles.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.5,
            radius: Math.random() * 2.5 + 1,
            depth: 1.2,
            alpha: 0.95,
            hue: 42 + Math.random() * 10,
            life: 1.0,
            decay: Math.random() * 0.02 + 0.015,
          });
        }
      };
    }

    // Main 60FPS animation loop
    const animate = () => {
      physics.clock += 0.016;

      // Autonomous gentle 4D float when idle
      const idleTime = performance.now() - physics.lastInteractionTime;
      if (autoOrbit && idleTime > 1200 && !physics.isPointerDown) {
        physics.targetRotY = Math.sin(physics.clock * 0.75) * 12 - 3;
        physics.targetRotX = Math.cos(physics.clock * 0.55) * 7 + 2;
      }

      // Spring physics
      const stiffness = 0.085;
      const damping = 0.78;
      physics.velX = (physics.velX + (physics.targetRotX - physics.currentRotX) * stiffness) * damping;
      physics.velY = (physics.velY + (physics.targetRotY - physics.currentRotY) * stiffness) * damping;
      physics.currentRotX += physics.velX;
      physics.currentRotY += physics.velY;

      // Tactile scale spring
      physics.scaleVel = (physics.scaleVel + (physics.targetScale - physics.currentScale) * 0.14) * 0.75;
      physics.currentScale += physics.scaleVel;

      if (physics.pulseIntensity > 0) {
        physics.pulseIntensity = Math.max(0, physics.pulseIntensity - 0.02);
      }

      // Apply 3D transform to master rig
      const totalScale = physics.currentScale * scale;
      rig.style.transform = `rotateX(${physics.currentRotX.toFixed(2)}deg) rotateY(${physics.currentRotY.toFixed(
        2
      )}deg) scale3d(${totalScale.toFixed(3)}, ${totalScale.toFixed(3)}, ${totalScale.toFixed(3)})`;

      // Update multi-layer Z depth & parallax
      const layers = rig.querySelectorAll<HTMLElement>('.ox-layer');
      const normX = physics.currentRotY / 28;
      const normY = -physics.currentRotX / 22;

      layers.forEach((layer) => {
        const baseZ = parseFloat(layer.getAttribute('data-z') || '0');
        const shiftX = parseFloat(layer.getAttribute('data-shift-x') || '0');
        const z = baseZ * depthMultiplier;
        const px = shiftX + normX * baseZ * 0.22 * depthMultiplier;
        const py = normY * baseZ * 0.16 * depthMultiplier;
        layer.style.transform = `translate3d(${px}px, ${py}px, ${z}px)`;
      });

      // Canvas particles & shockwaves
      if (ctx && canvas) {
        ctx.clearRect(0, 0, cw, ch);
        const parallaxX = physics.currentRotY * 1.2;
        const parallaxY = -physics.currentRotX * 1.2;

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.life !== null) {
            p.life -= p.decay;
            if (p.life <= 0) {
              particles.splice(i, 1);
              continue;
            }
          } else {
            if (p.y < -20) p.y = ch + 20;
            if (p.x < -20) p.x = cw + 20;
            if (p.x > cw + 20) p.x = -20;
          }

          const drawX = p.x + parallaxX * p.depth;
          const drawY = p.y + parallaxY * p.depth;
          const currentAlpha =
            p.life !== null ? p.alpha * p.life : p.alpha * (0.65 + 0.35 * Math.sin(physics.clock * 2 + i));

          const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, p.radius * 3);
          grad.addColorStop(0, `hsla(${p.hue}, 95%, 85%, ${currentAlpha})`);
          grad.addColorStop(0.4, `hsla(${p.hue}, 90%, 55%, ${currentAlpha * 0.55})`);
          grad.addColorStop(1, `hsla(${p.hue}, 90%, 40%, 0)`);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.radius * 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Render expanding shockwaves
        for (let i = shockwaves.length - 1; i >= 0; i--) {
          const sw = shockwaves[i];
          sw.radius += (sw.maxRadius - sw.radius) * 0.08 + 3.5;
          sw.alpha *= 0.92;

          if (sw.alpha <= 0.01) {
            shockwaves.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 220, 130, ${sw.alpha})`;
          ctx.lineWidth = 2.5;
          ctx.shadowColor = 'rgba(255, 200, 90, 0.8)';
          ctx.shadowBlur = 16;
          ctx.stroke();
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [autoOrbit, depthMultiplier, scale]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[480px] sm:h-[560px] md:h-[620px] flex items-center justify-center select-none overflow-hidden cursor-grab active:cursor-grabbing ${className}`}
      style={
        {
          perspective: '1350px',
          '--pointer-x': '50%',
          '--pointer-y': '50%',
          '--energy-speed': '1',
          '--flare-scale': '1',
        } as React.CSSProperties
      }
      onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
      onMouseDown={(e) => {
        physicsRef.current.isPointerDown = true;
        triggerPulse(e.clientX, e.clientY);
      }}
      onMouseUp={() => {
        physicsRef.current.isPointerDown = false;
      }}
      onTouchStart={(e) => {
        physicsRef.current.isPointerDown = true;
        if (e.touches.length > 0) {
          handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
          triggerPulse(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length > 0) {
          handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={() => {
        physicsRef.current.isPointerDown = false;
      }}
    >
      {/* Particle Canvas */}
      <canvas ref={fxCanvasRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />

      {/* Master 3D Sculpture Rig */}
      <div
        ref={rigRef}
        className="relative w-full max-w-[760px] h-[480px] flex flex-col items-center justify-center will-change-transform z-20"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* ===================================================
             1. PROCEDURAL MULTI-LAYER 4D "OX" SCULPTURE
             =================================================== */}
        <div className="relative w-full h-[58%] flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
          {/* SVG Definitions */}
          <svg width="0" height="0" className="absolute">
            <defs>
              <linearGradient id={`${idPrefix}-gold-primary`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff6d6" />
                <stop offset="18%" stopColor="#e5c172" />
                <stop offset="40%" stopColor="#9e7425" />
                <stop offset="62%" stopColor="#fdf0be" />
                <stop offset="82%" stopColor="#b88933" />
                <stop offset="100%" stopColor="#5c4110" />
              </linearGradient>

              <linearGradient id={`${idPrefix}-gold-specular`} x1="10%" y1="0%" x2="90%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="25%" stopColor="#fbe39c" />
                <stop offset="55%" stopColor="#b38228" />
                <stop offset="80%" stopColor="#fff2c2" />
                <stop offset="100%" stopColor="#7a5414" />
              </linearGradient>

              <linearGradient id={`${idPrefix}-chrome-silver`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="16%" stopColor="#cfd6df" />
                <stop offset="34%" stopColor="#4e5661" />
                <stop offset="48%" stopColor="#191d24" />
                <stop offset="65%" stopColor="#aeb7c4" />
                <stop offset="84%" stopColor="#f7fafe" />
                <stop offset="100%" stopColor="#353b45" />
              </linearGradient>

              <linearGradient id={`${idPrefix}-dark-alloy`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2a303c" />
                <stop offset="50%" stopColor="#0e1117" />
                <stop offset="100%" stopColor="#3a3222" />
              </linearGradient>

              <linearGradient id={`${idPrefix}-smoky-glass`} x1="0%" y1="0%" x2="100%" y2="85%">
                <stop offset="0%" stopColor="rgba(225, 240, 255, 0.42)" />
                <stop offset="28%" stopColor="rgba(85, 105, 125, 0.18)" />
                <stop offset="60%" stopColor="rgba(18, 24, 32, 0.55)" />
                <stop offset="85%" stopColor="rgba(245, 210, 130, 0.32)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.48)" />
              </linearGradient>

              <linearGradient id={`${idPrefix}-energy-glow`} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="rgba(255, 200, 80, 0)" />
                <stop offset="35%" stopColor="#ffd978" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="65%" stopColor="#ffbe42" />
                <stop offset="100%" stopColor="rgba(255, 200, 80, 0)" />
              </linearGradient>

              <pattern
                id={`${idPrefix}-gold-micro-mesh`}
                width="10"
                height="10"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(28)"
              >
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(245, 198, 98, 0.55)" strokeWidth="1.1" />
                <circle cx="5" cy="5" r="1.1" fill="rgba(255, 230, 150, 0.65)" />
              </pattern>

              <filter id={`${idPrefix}-gold-bloom`} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="4" result="blur1" />
                <feGaussianBlur stdDeviation="10" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur2" />
                  <feMergeNode in="blur1" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
          </svg>

          {/* LAYER 1 (Z: -52px): Deep Back Shadow & Alloy Shell */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="-52"
            data-shift-x="-14"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <ellipse cx="322" cy="222" rx="174" ry="170" fill="none" stroke={`url(#${idPrefix}-dark-alloy)`} strokeWidth="38" opacity="0.8" />
              <path d="M 415 86 C 485 86, 535 140, 595 222 C 640 285, 675 342, 700 365" fill="none" stroke="#12161f" strokeWidth="34" strokeLinecap="round" />
              <path d="M 420 358 C 495 352, 545 292, 600 222 C 645 162, 680 105, 702 82" fill="none" stroke="#12161f" strokeWidth="34" strokeLinecap="round" />
            </svg>
          </div>

          {/* LAYER 2 (Z: -34px): Refractive Glass & Chrome Rings */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="-34"
            data-shift-x="-9"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <ellipse cx="328" cy="220" rx="172" ry="168" fill="none" stroke={`url(#${idPrefix}-chrome-silver)`} strokeWidth="22" opacity="0.75" />
              <ellipse cx="336" cy="220" rx="162" ry="160" fill="none" stroke={`url(#${idPrefix}-smoky-glass)`} strokeWidth="28" />
              <path d="M 555 78 C 520 118, 520 172, 565 222 C 610 272, 650 325, 695 362" fill="none" stroke={`url(#${idPrefix}-chrome-silver)`} strokeWidth="20" strokeLinecap="round" />
              <path d="M 555 366 C 520 326, 520 272, 565 222 C 610 172, 650 118, 695 82" fill="none" stroke={`url(#${idPrefix}-chrome-silver)`} strokeWidth="20" strokeLinecap="round" />
            </svg>
          </div>

          {/* LAYER 3 (Z: -16px): Golden Micro-Mesh Channel */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="-16"
            data-shift-x="-4"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <ellipse cx="352" cy="222" rx="134" ry="130" fill="none" stroke={`url(#${idPrefix}-gold-micro-mesh)`} strokeWidth="32" />
              <path d="M 352 92 C 445 92, 505 155, 565 222 C 615 278, 650 330, 675 358" fill="none" stroke={`url(#${idPrefix}-gold-micro-mesh)`} strokeWidth="24" />
              <path d="M 352 352 C 445 352, 505 289, 565 222 C 615 166, 650 114, 675 86" fill="none" stroke={`url(#${idPrefix}-gold-micro-mesh)`} strokeWidth="24" />
            </svg>
          </div>

          {/* LAYER 4 (Z: 0px): Chrome Silver Inner Core Ring of O */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="0"
            data-shift-x="0"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <ellipse cx="358" cy="224" rx="100" ry="96" fill="none" stroke={`url(#${idPrefix}-chrome-silver)`} strokeWidth="28" />
              <ellipse cx="362" cy="224" rx="87" ry="84" fill="none" stroke="#ffffff" strokeWidth="3.5" opacity="0.9" />
              <ellipse cx="354" cy="224" rx="114" ry="110" fill="none" stroke={`url(#${idPrefix}-gold-primary)`} strokeWidth="5.5" opacity="0.92" />
            </svg>
          </div>

          {/* LAYER 5 (Z: +18px): Sweeping Gold & Glass Diagonal Ribbon 1 */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="18"
            data-shift-x="4"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <path d="M 355 52 C 232 52, 162 128, 162 222 C 162 316, 232 390, 355 390 C 425 390, 480 355, 520 305" fill="none" stroke={`url(#${idPrefix}-gold-primary)`} strokeWidth="14" strokeLinecap="round" />
              <path d="M 215 145 C 245 88, 305 64, 372 72 C 455 82, 512 152, 568 222 C 615 280, 648 332, 672 362" fill="none" stroke={`url(#${idPrefix}-gold-specular)`} strokeWidth="22" strokeLinecap="round" />
              <path d="M 215 145 C 245 88, 305 64, 372 72 C 455 82, 512 152, 568 222 C 615 280, 648 332, 672 362" fill="none" stroke={`url(#${idPrefix}-smoky-glass)`} strokeWidth="10" strokeLinecap="round" />
            </svg>
          </div>

          {/* LAYER 6 (Z: +36px): Over-Crossing Primary Ribbon 2 */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="36"
            data-shift-x="8"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <path d="M 485 155 C 458 102, 405 74, 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80" fill="none" stroke={`url(#${idPrefix}-gold-specular)`} strokeWidth="25" strokeLinecap="round" />
              <path d="M 485 155 C 458 102, 405 74, 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80" fill="none" stroke={`url(#${idPrefix}-smoky-glass)`} strokeWidth="11" strokeLinecap="round" />
              <path d="M 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80" fill="none" stroke="#fff9e2" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
            </svg>
          </div>

          {/* LAYER 7 (Z: +52px): Animated Flowing Golden Energy Streams */}
          <div
            className="ox-layer absolute inset-0 flex items-center justify-center pointer-events-none"
            data-z="52"
            data-shift-x="11"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <svg viewBox="0 0 800 440" className="w-full h-full max-w-[680px]">
              <path
                className="animate-[pulse_3s_ease-in-out_infinite]"
                style={{
                  strokeDasharray: '180 620',
                  animation: 'flowStream1 3.5s linear infinite',
                }}
                d="M 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80"
                fill="none"
                stroke={`url(#${idPrefix}-energy-glow)`}
                strokeWidth="7"
                strokeLinecap="round"
                filter={`url(#${idPrefix}-gold-bloom)`}
              />
              <path
                style={{
                  strokeDasharray: '140 580',
                  animation: 'flowStream2 2.8s linear infinite',
                }}
                d="M 215 145 C 245 88, 305 64, 372 72 C 455 82, 512 152, 568 222 C 615 280, 648 332, 672 362"
                fill="none"
                stroke={`url(#${idPrefix}-energy-glow)`}
                strokeWidth="6"
                strokeLinecap="round"
                filter={`url(#${idPrefix}-gold-bloom)`}
              />
            </svg>
          </div>

          {/* LAYER 8 (Z: +68px): Optical Starburst Lens Flares */}
          <div
            className="ox-layer absolute inset-0 pointer-events-none"
            data-z="68"
            data-shift-x="14"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {/* Hotspot 1: Left rim of O */}
            <div className="absolute left-[24%] top-[50%] -translate-x-1/2 -translate-y-1/2">
              <div className="w-8 h-8 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fff4c8_30%,rgba(235,175,65,0.55)_60%,transparent_75%)] shadow-[0_0_24px_8px_rgba(255,220,130,0.6)]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent" />
            </div>
            {/* Hotspot 2: Top crest of O */}
            <div className="absolute left-[43%] top-[17%] -translate-x-1/2 -translate-y-1/2">
              <div className="w-7 h-7 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fff4c8_30%,rgba(235,175,65,0.55)_60%,transparent_75%)] shadow-[0_0_20px_6px_rgba(255,220,130,0.6)]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent" />
            </div>
            {/* Hotspot 3: Central X intersection core */}
            <div className="absolute left-[67%] top-[50%] -translate-x-1/2 -translate-y-1/2">
              <div className="w-9 h-9 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fff4c8_30%,rgba(235,175,65,0.55)_60%,transparent_75%)] shadow-[0_0_28px_10px_rgba(255,220,130,0.7)]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-44 h-[3px] bg-gradient-to-r from-transparent via-white to-transparent" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[2px] h-24 bg-gradient-to-b from-transparent via-white to-transparent" />
            </div>
          </div>
        </div>

        {/* ===================================================
             2. 3D EXTRUDED METALLIC TYPOGRAPHY ("OENEXA")
             =================================================== */}
        <div
          className="relative w-full h-[24%] flex flex-col items-center justify-start mt-2"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="relative flex justify-center items-center h-20 w-full" style={{ transformStyle: 'preserve-3d' }}>
            {/* Extruded Back & Mid Layers */}
            <div
              className="absolute font-['Montserrat',sans-serif] font-black text-4xl sm:text-5xl md:text-6xl tracking-[0.085em] uppercase text-[#1a1712] select-none"
              style={{ transform: 'translateZ(-12px)' }}
            >
              OENEXA
            </div>
            <div
              className="absolute font-['Montserrat',sans-serif] font-black text-4xl sm:text-5xl md:text-6xl tracking-[0.085em] uppercase text-[#574523] select-none"
              style={{ transform: 'translateZ(-5px)' }}
            >
              OENEXA
            </div>
            {/* Front Metallic Champagne Gold Face */}
            <div
              className="absolute font-['Montserrat',sans-serif] font-black text-4xl sm:text-5xl md:text-6xl tracking-[0.085em] uppercase select-none bg-gradient-to-b from-white via-[#f6e6bc] via-[20%] via-[#c9a66b] via-[45%] to-[#9c7b44] bg-clip-text text-transparent drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
              style={{
                transform: 'translateZ(10px)',
                WebkitTextStroke: '1px rgba(245, 247, 252, 0.8)',
              }}
            >
              OENEXA
            </div>
          </div>

          {/* Subtitle: INNOVATIVE SOLUTIONS */}
          <div
            className="font-['Montserrat',sans-serif] font-medium text-[10px] sm:text-xs md:text-sm tracking-[0.42em] uppercase text-[#d8d6ce] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] select-none mt-1"
            style={{ transform: 'translateZ(24px)' }}
          >
            INNOVATIVE SOLUTIONS
          </div>
        </div>

        {/* ===================================================
             3. GLOSSY STUDIO FLOOR & MIRROR REFLECTION
             =================================================== */}
        <div
          className="relative w-[120%] h-[18%] flex flex-col items-center justify-start pointer-events-none opacity-40 blur-[1.2px]"
          style={{
            transform: 'rotateX(72deg) translateZ(-26px) scaleY(-1)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, transparent 80%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, transparent 80%)',
          }}
        >
          <div className="font-['Montserrat',sans-serif] font-black text-3xl sm:text-4xl tracking-[0.085em] uppercase text-[#c3a05f]/40">
            OENEXA
          </div>
          <div className="font-['Montserrat',sans-serif] font-medium text-[9px] tracking-[0.42em] uppercase text-[#c7b693]/50">
            INNOVATIVE SOLUTIONS
          </div>
        </div>
      </div>

      {/* Floating HUD Controls */}
      {showControls && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0a0c12]/80 border border-[#d4af3f]/30 backdrop-blur-md shadow-2xl text-[10px] uppercase tracking-wider text-[#e5dec9]">
          <button
            onClick={() => setAutoOrbit(!autoOrbit)}
            className={`px-3 py-1 rounded-full border transition-all cursor-pointer font-semibold ${
              autoOrbit
                ? 'bg-gradient-to-r from-[#d4af37] to-[#99741c] text-black border-[#fff2b2]'
                : 'bg-white/5 border-white/20 text-[#f7e7b4] hover:bg-white/10'
            }`}
          >
            4D Float: {autoOrbit ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              triggerPulse(rect.left, rect.top);
            }}
            className="px-3 py-1 rounded-full border border-[#d4af3f]/40 bg-[#d4af3f]/10 text-[#f7e7b4] hover:bg-[#d4af3f]/25 transition-all cursor-pointer font-semibold"
          >
            ⚡ Energy Pulse
          </button>
          <div className="hidden sm:flex items-center gap-2 px-2 text-[9px] text-[#f0e1be]/80">
            <span>Depth</span>
            <input
              type="range"
              min="0.4"
              max="2.0"
              step="0.1"
              value={depthMultiplier}
              onChange={(e) => setDepthMultiplier(parseFloat(e.target.value))}
              className="w-16 h-1 bg-white/20 rounded accent-[#f5d98b] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* CSS Keyframe Animations for Energy Streams */}
      <style>{`
        @keyframes flowStream1 {
          from { stroke-dashoffset: 800; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes flowStream2 {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -720; }
        }
      `}</style>
    </div>
  );
};

export default CinematicLogo;
