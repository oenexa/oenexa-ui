import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../hooks/useTheme';

export interface TradingFloor3DBackdropProps {
  className?: string;
  intensity?: number;
}

interface TraderPod {
  x: number;
  y: number;
  z: number;
  screens: number;
  standing?: boolean;
  activeColor: string;
}

interface SignalRay {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  length: number;
  color: string;
  symbol: string;
  alpha: number;
}

export const TradingFloor3DBackdrop: React.FC<TradingFloor3DBackdropProps> = ({
  className = '',
  intensity = 1.0,
}) => {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let cw = window.innerWidth;
    let ch = window.innerHeight;

    // Mouse parallax tracking
    let targetRotX = 0;
    let targetRotY = 0;
    let rotX = 0;
    let rotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / cw - 0.5) * 2;
      const ny = (e.clientY / ch - 0.5) * 2;
      targetRotY = nx * 0.18;
      targetRotX = -ny * 0.12;
    };

    const handleResize = () => {
      cw = window.innerWidth;
      ch = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cw * dpr;
      canvas.height = ch * dpr;
      ctx.scale(dpr, dpr);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);

    const isLight = theme === 'light';

    // 3D Workstations with Traders
    const pods: TraderPod[] = [
      { x: -340, y: 120, z: 320, screens: 3, standing: false, activeColor: '#10b981' },
      { x: -140, y: 100, z: 240, screens: 2, standing: true, activeColor: '#38bdf8' },
      { x: 120, y: 90, z: 220, screens: 3, standing: false, activeColor: '#f59e0b' },
      { x: 320, y: 130, z: 340, screens: 2, standing: false, activeColor: '#10b981' },
      { x: -220, y: 160, z: 460, screens: 2, standing: false, activeColor: '#6366f1' },
      { x: 180, y: 170, z: 480, screens: 3, standing: true, activeColor: '#10b981' },
    ];

    // Dynamic 3D trade signal rays
    const signalRays: SignalRay[] = [];
    const SYMBOLS = ['BTC ▲', 'ETH ▲', 'SOL ▲', 'USDT 99.9%', 'BUY 68.5k', 'ORDER FILL', 'SIGNAL 98%'];
    const COLORS = ['#10b981', '#38bdf8', '#f59e0b', '#34d399', '#818cf8'];

    for (let i = 0; i < 24; i++) {
      signalRays.push({
        x: (Math.random() - 0.5) * 700,
        y: 180 + Math.random() * 80,
        z: 150 + Math.random() * 600,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.8 - Math.random() * 1.6,
        vz: (Math.random() - 0.5) * 0.4,
        length: 25 + Math.random() * 40,
        color: COLORS[i % COLORS.length],
        symbol: SYMBOLS[i % SYMBOLS.length],
        alpha: 0.3 + Math.random() * 0.5,
      });
    }

    // 3D Projection Helper
    const FOCAL = 420;
    const project = (px: number, py: number, pz: number) => {
      // Apply mouse rotation around Y and X
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = px * cosY - pz * sinY;
      const z1 = px * sinY + pz * cosY;

      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y1 = py * cosX - z1 * sinX;
      const z2 = py * sinX + z1 * cosX;

      const depth = Math.max(z2 + 400, 40);
      const scale = FOCAL / depth;

      return {
        x: cw / 2 + x1 * scale,
        y: ch / 2 + (y1 + 40) * scale,
        scale: scale,
        depth: depth,
      };
    };

    let clock = 0;

    const render = () => {
      clock += 0.018;

      // Smooth camera interpolation
      rotX += (targetRotX - rotX) * 0.04;
      rotY += (targetRotY - rotY) * 0.04;

      ctx.clearRect(0, 0, cw, ch);

      // Deep atmospheric background glow
      const bgGrad = ctx.createRadialGradient(
        cw / 2, ch * 0.45, 80,
        cw / 2, ch * 0.5, Math.max(cw, ch) * 0.85
      );
      if (isLight) {
        bgGrad.addColorStop(0, 'rgba(240, 246, 255, 0.95)');
        bgGrad.addColorStop(0.5, 'rgba(230, 238, 250, 0.98)');
        bgGrad.addColorStop(1, 'rgba(218, 228, 242, 1)');
      } else {
        bgGrad.addColorStop(0, 'rgba(10, 20, 36, 0.92)');
        bgGrad.addColorStop(0.45, 'rgba(6, 12, 22, 0.96)');
        bgGrad.addColorStop(1, 'rgba(2, 6, 12, 1)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cw, ch);

      // ── 1. 3D PERSPECTIVE FLOOR GRID ──
      ctx.lineWidth = 1;
      const gridZMin = 140;
      const gridZMax = 850;
      const gridStepZ = 45;
      const gridXMin = -550;
      const gridXMax = 550;
      const gridStepX = 55;
      const floorY = 220;

      // Longitudinal lines
      for (let x = gridXMin; x <= gridXMax; x += gridStepX) {
        const p1 = project(x, floorY, gridZMin);
        const p2 = project(x, floorY, gridZMax);
        const alpha = Math.max(0, 0.22 - Math.abs(x) / 3000) * intensity;

        ctx.strokeStyle = isLight
          ? `rgba(70, 110, 160, ${alpha * 0.4})`
          : `rgba(20, 184, 166, ${alpha * 0.6})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // Latitudinal lines
      for (let z = gridZMin; z <= gridZMax; z += gridStepZ) {
        const p1 = project(gridXMin, floorY, z);
        const p2 = project(gridXMax, floorY, z);
        const zNorm = 1 - (z - gridZMin) / (gridZMax - gridZMin);
        const alpha = Math.max(0, zNorm * 0.25) * intensity;

        ctx.strokeStyle = isLight
          ? `rgba(60, 100, 150, ${alpha * 0.35})`
          : `rgba(45, 212, 191, ${alpha * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      // ── 2. BACKGROUND HOLOGRAPHIC SIGNAL WALL ──
      const wallZ = 820;
      const wallTopLeft = project(-480, -180, wallZ);
      const wallBottomRight = project(480, 190, wallZ);
      const wallWidth = wallBottomRight.x - wallTopLeft.x;
      const wallHeight = wallBottomRight.y - wallTopLeft.y;

      if (wallWidth > 0 && wallHeight > 0) {
        ctx.save();
        ctx.fillStyle = isLight
          ? 'rgba(215, 230, 250, 0.15)'
          : 'rgba(12, 30, 54, 0.35)';
        ctx.fillRect(wallTopLeft.x, wallTopLeft.y, wallWidth, wallHeight);

        // Holographic screen border
        ctx.strokeStyle = isLight
          ? 'rgba(56, 189, 248, 0.3)'
          : 'rgba(56, 189, 248, 0.45)';
        ctx.strokeRect(wallTopLeft.x, wallTopLeft.y, wallWidth, wallHeight);

        // Holographic trade signal wave
        ctx.beginPath();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isLight ? 'rgba(16, 185, 129, 0.6)' : 'rgba(52, 211, 153, 0.75)';
        for (let i = 0; i <= 30; i++) {
          const wx = wallTopLeft.x + (wallWidth / 30) * i;
          const wy = wallTopLeft.y + wallHeight * 0.5 + Math.sin(clock * 2 + i * 0.4) * (wallHeight * 0.22);
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();

        // Secondary amber signal wave
        ctx.beginPath();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = isLight ? 'rgba(245, 158, 11, 0.5)' : 'rgba(251, 191, 36, 0.65)';
        for (let i = 0; i <= 30; i++) {
          const wx = wallTopLeft.x + (wallWidth / 30) * i;
          const wy = wallTopLeft.y + wallHeight * 0.4 + Math.cos(clock * 1.5 + i * 0.35) * (wallHeight * 0.18);
          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();

        ctx.restore();
      }

      // ── 3. TRADERS AT MULTI-SCREEN DESKS ──
      // Sort pods by depth (back to front)
      const sortedPods = [...pods].sort((a, b) => b.z - a.z);

      for (const pod of sortedPods) {
        const deskCenter = project(pod.x, pod.y, pod.z);
        const s = deskCenter.scale;

        // Desk width and height scaled by 3D perspective
        const dw = 110 * s;
        const dh = 24 * s;

        // Desk surface
        ctx.fillStyle = isLight ? 'rgba(160, 180, 205, 0.8)' : 'rgba(18, 30, 48, 0.85)';
        ctx.strokeStyle = isLight ? 'rgba(100, 130, 170, 0.5)' : 'rgba(40, 75, 110, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(deskCenter.x - dw / 2, deskCenter.y, dw, dh, 3 * s);
        ctx.fill();
        ctx.stroke();

        // Multi-monitors on desk
        const numScreens = pod.screens;
        const sw = 28 * s;
        const sh = 38 * s;
        const screenSpacing = sw * 1.05;

        for (let j = 0; j < numScreens; j++) {
          const offsetX = (j - (numScreens - 1) / 2) * screenSpacing;
          const scrX = deskCenter.x + offsetX - sw / 2;
          const scrY = deskCenter.y - sh + 4 * s;

          // Monitor frame
          ctx.fillStyle = isLight ? 'rgba(220, 235, 255, 0.9)' : 'rgba(6, 16, 28, 0.95)';
          ctx.strokeStyle = isLight ? 'rgba(56, 189, 248, 0.5)' : pod.activeColor;
          ctx.lineWidth = 1.2 * s;
          ctx.beginPath();
          ctx.roundRect(scrX, scrY, sw, sh, 2 * s);
          ctx.fill();
          ctx.stroke();

          // Monitor screen content (live candlestick / order book lines)
          const pulse = (Math.sin(clock * 3 + j + pod.x) + 1) * 0.5;
          ctx.fillStyle = pod.activeColor;
          ctx.globalAlpha = 0.55 + pulse * 0.35;

          // Mini price line on screen
          ctx.beginPath();
          ctx.moveTo(scrX + 3 * s, scrY + sh * 0.7);
          ctx.lineTo(scrX + sw * 0.4, scrY + sh * 0.35 - pulse * 4 * s);
          ctx.lineTo(scrX + sw * 0.7, scrY + sh * 0.55);
          ctx.lineTo(scrX + sw - 3 * s, scrY + sh * 0.25 - pulse * 3 * s);
          ctx.strokeStyle = pod.activeColor;
          ctx.lineWidth = 1 * s;
          ctx.stroke();

          // Green/Cyan trade signal glow around monitor
          ctx.shadowColor = pod.activeColor;
          ctx.shadowBlur = 8 * s;
          ctx.globalAlpha = 1.0;
          ctx.shadowBlur = 0;
        }

        // Trader Silhouette (Seated or Standing)
        const traderH = (pod.standing ? 68 : 50) * s;
        const traderW = 28 * s;
        const traderX = deskCenter.x;
        const traderY = deskCenter.y - (pod.standing ? 15 * s : 6 * s);

        ctx.save();
        // Body silhouette
        ctx.fillStyle = isLight ? 'rgba(50, 75, 110, 0.85)' : 'rgba(10, 20, 34, 0.92)';
        ctx.beginPath();
        // Torso
        ctx.ellipse(traderX, traderY - traderH * 0.38, traderW * 0.6, traderH * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();

        // Head
        const headR = 9 * s;
        ctx.beginPath();
        ctx.arc(traderX, traderY - traderH * 0.75, headR, 0, Math.PI * 2);
        ctx.fill();

        // Ambient screen glow on trader silhouette edge
        ctx.strokeStyle = pod.activeColor;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1.2 * s;
        ctx.stroke();
        ctx.restore();
      }

      // ── 4. 3D TRADE SIGNAL BEAMS & TELEMETRY LABELS ──
      for (const ray of signalRays) {
        ray.y += ray.vy;
        ray.x += ray.vx;
        ray.z += ray.vz;

        // Reset if ray goes above screen
        if (ray.y < -120) {
          ray.y = 200 + Math.random() * 40;
          ray.x = (Math.random() - 0.5) * 650;
          ray.z = 180 + Math.random() * 550;
        }

        const pTop = project(ray.x, ray.y, ray.z);
        const pBottom = project(ray.x, ray.y + ray.length, ray.z);

        const s = pTop.scale;
        const alpha = Math.min(1, ray.alpha * s * 1.8 * intensity);

        if (alpha > 0.05) {
          // Vertical signal laser
          ctx.save();
          ctx.strokeStyle = ray.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1.5 * s;
          ctx.beginPath();
          ctx.moveTo(pTop.x, pTop.y);
          ctx.lineTo(pBottom.x, pBottom.y);
          ctx.stroke();

          // Glowing signal pulse dot at tip
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = ray.color;
          ctx.shadowBlur = 10 * s;
          ctx.beginPath();
          ctx.arc(pTop.x, pTop.y, 2.2 * s, 0, Math.PI * 2);
          ctx.fill();

          // Floating mini telemetry text
          if (s > 0.55 && (ray.symbol.includes('▲') || ray.symbol.includes('BUY'))) {
            ctx.font = `${Math.round(8 * s)}px Inter, sans-serif`;
            ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.75)' : ray.color;
            ctx.shadowBlur = 0;
            ctx.fillText(ray.symbol, pTop.x + 5 * s, pTop.y);
          }

          ctx.restore();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [theme, intensity]);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};

export default TradingFloor3DBackdrop;
