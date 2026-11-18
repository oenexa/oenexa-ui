import React from 'react';

export interface OenexaLogoProps {
  /** 'icon' for the OX emblem only, 'full' for emblem + OENEXA text */
  variant?: 'icon' | 'full';
  /** Preset sizes or custom pixel size */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
  /** Optional extra CSS classes */
  className?: string;
  /** Whether to show optical golden glow bloom */
  glow?: boolean;
  /** Subtitle to show under OENEXA text (default: 'INNOVATIVE SOLUTIONS') */
  subtitle?: string;
}

const sizeMap = {
  xs: { iconWidth: 28, iconHeight: 18, textClass: 'text-base', subClass: 'text-[7px]' },
  sm: { iconWidth: 38, iconHeight: 24, textClass: 'text-lg', subClass: 'text-[8px]' },
  md: { iconWidth: 52, iconHeight: 32, textClass: 'text-2xl', subClass: 'text-[9px]' },
  lg: { iconWidth: 78, iconHeight: 46, textClass: 'text-4xl', subClass: 'text-[11px]' },
  xl: { iconWidth: 120, iconHeight: 70, textClass: 'text-6xl', subClass: 'text-[14px]' },
};

export const OenexaLogo: React.FC<OenexaLogoProps> = ({
  variant = 'icon',
  size = 'md',
  className = '',
  glow = true,
  subtitle = 'INNOVATIVE SOLUTIONS',
}) => {
  const isPreset = typeof size === 'string' && size in sizeMap;
  const currentSize = isPreset ? sizeMap[size as keyof typeof sizeMap] : sizeMap.md;
  const width = typeof size === 'number' ? size : currentSize.iconWidth;
  const height = typeof size === 'number' ? Math.round(size * 0.58) : currentSize.iconHeight;

  // Unique IDs for SVG definitions to prevent conflicts when rendered multiple times
  const idPrefix = React.useId().replace(/:/g, '');

  const EmblemSVG = (
    <svg
      width={width}
      height={height}
      viewBox="0 0 800 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`overflow-visible select-none transition-transform duration-300 ${
        glow ? 'drop-shadow-[0_0_12px_rgba(240,185,11,0.35)]' : ''
      }`}
    >
      <defs>
        {/* Brushed Champagne & Rich 24k Gold Gradient */}
        <linearGradient id={`${idPrefix}-gold-primary`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fff6d6" />
          <stop offset="18%" stopColor="#e5c172" />
          <stop offset="40%" stopColor="#9e7425" />
          <stop offset="62%" stopColor="#fdf0be" />
          <stop offset="82%" stopColor="#b88933" />
          <stop offset="100%" stopColor="#5c4110" />
        </linearGradient>

        {/* High-Contrast Specular Gold Rim */}
        <linearGradient id={`${idPrefix}-gold-specular`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#fbe39c" />
          <stop offset="55%" stopColor="#b38228" />
          <stop offset="80%" stopColor="#fff2c2" />
          <stop offset="100%" stopColor="#7a5414" />
        </linearGradient>

        {/* Polished Chrome Silver Gradient */}
        <linearGradient id={`${idPrefix}-chrome-silver`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="16%" stopColor="#cfd6df" />
          <stop offset="34%" stopColor="#4e5661" />
          <stop offset="48%" stopColor="#191d24" />
          <stop offset="65%" stopColor="#aeb7c4" />
          <stop offset="84%" stopColor="#f7fafe" />
          <stop offset="100%" stopColor="#353b45" />
        </linearGradient>

        {/* Dark Gunmetal 3D Alloy */}
        <linearGradient id={`${idPrefix}-dark-alloy`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2a303c" />
          <stop offset="50%" stopColor="#0e1117" />
          <stop offset="100%" stopColor="#3a3222" />
        </linearGradient>

        {/* Smoky Glass Gradient */}
        <linearGradient id={`${idPrefix}-smoky-glass`} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="rgba(225, 240, 255, 0.42)" />
          <stop offset="28%" stopColor="rgba(85, 105, 125, 0.18)" />
          <stop offset="60%" stopColor="rgba(18, 24, 32, 0.55)" />
          <stop offset="85%" stopColor="rgba(245, 210, 130, 0.32)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0.48)" />
        </linearGradient>

        {/* Golden Honeycomb Micro-Mesh */}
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
      </defs>

      {/* Layer 1: Outer Dark Shadow & Alloy Shell */}
      <ellipse
        cx="322"
        cy="222"
        rx="174"
        ry="170"
        fill="none"
        stroke={`url(#${idPrefix}-dark-alloy)`}
        strokeWidth="38"
        opacity="0.85"
      />
      <path
        d="M 415 86 C 485 86, 535 140, 595 222 C 640 285, 675 342, 700 365"
        fill="none"
        stroke="#12161f"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        d="M 420 358 C 495 352, 545 292, 600 222 C 645 162, 680 105, 702 82"
        fill="none"
        stroke="#12161f"
        strokeWidth="34"
        strokeLinecap="round"
      />

      {/* Layer 2: Silver & Smoky Glass Back Rings */}
      <ellipse
        cx="328"
        cy="220"
        rx="172"
        ry="168"
        fill="none"
        stroke={`url(#${idPrefix}-chrome-silver)`}
        strokeWidth="20"
        opacity="0.75"
      />
      <ellipse
        cx="336"
        cy="220"
        rx="162"
        ry="160"
        fill="none"
        stroke={`url(#${idPrefix}-smoky-glass)`}
        strokeWidth="26"
      />

      {/* Right X Outer Fins */}
      <path
        d="M 555 78 C 520 118, 520 172, 565 222 C 610 272, 650 325, 695 362"
        fill="none"
        stroke={`url(#${idPrefix}-chrome-silver)`}
        strokeWidth="20"
        strokeLinecap="round"
      />
      <path
        d="M 555 366 C 520 326, 520 272, 565 222 C 610 172, 650 118, 695 82"
        fill="none"
        stroke={`url(#${idPrefix}-chrome-silver)`}
        strokeWidth="20"
        strokeLinecap="round"
      />

      {/* Layer 3: Golden Micro-Grid Track */}
      <ellipse
        cx="352"
        cy="222"
        rx="134"
        ry="130"
        fill="none"
        stroke={`url(#${idPrefix}-gold-micro-mesh)`}
        strokeWidth="30"
      />
      <path
        d="M 352 92 C 445 92, 505 155, 565 222 C 615 278, 650 330, 675 358"
        fill="none"
        stroke={`url(#${idPrefix}-gold-micro-mesh)`}
        strokeWidth="24"
      />
      <path
        d="M 352 352 C 445 352, 505 289, 565 222 C 615 166, 650 114, 675 86"
        fill="none"
        stroke={`url(#${idPrefix}-gold-micro-mesh)`}
        strokeWidth="24"
      />

      {/* Layer 4: Heavy Bevel Chrome Silver Inner Core Ring of O */}
      <ellipse
        cx="358"
        cy="224"
        rx="100"
        ry="96"
        fill="none"
        stroke={`url(#${idPrefix}-chrome-silver)`}
        strokeWidth="28"
      />
      <ellipse
        cx="362"
        cy="224"
        rx="87"
        ry="84"
        fill="none"
        stroke="#ffffff"
        strokeWidth="3.5"
        opacity="0.9"
      />
      <ellipse
        cx="354"
        cy="224"
        rx="114"
        ry="110"
        fill="none"
        stroke={`url(#${idPrefix}-gold-primary)`}
        strokeWidth="5.5"
        opacity="0.92"
      />

      {/* Layer 5: Primary Sweeping Gold & Glass Diagonal Ribbon (Top O -> Down X) */}
      <path
        d="M 355 52 C 232 52, 162 128, 162 222 C 162 316, 232 390, 355 390 C 425 390, 480 355, 520 305"
        fill="none"
        stroke={`url(#${idPrefix}-gold-primary)`}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M 215 145 C 245 88, 305 64, 372 72 C 455 82, 512 152, 568 222 C 615 280, 648 332, 672 362"
        fill="none"
        stroke={`url(#${idPrefix}-gold-specular)`}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path
        d="M 215 145 C 245 88, 305 64, 372 72 C 455 82, 512 152, 568 222 C 615 280, 648 332, 672 362"
        fill="none"
        stroke={`url(#${idPrefix}-smoky-glass)`}
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* Layer 6: Over-Crossing Primary Ribbon (Bottom O -> Up X) */}
      <path
        d="M 485 155 C 458 102, 405 74, 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80"
        fill="none"
        stroke={`url(#${idPrefix}-gold-specular)`}
        strokeWidth="25"
        strokeLinecap="round"
      />
      <path
        d="M 485 155 C 458 102, 405 74, 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80"
        fill="none"
        stroke={`url(#${idPrefix}-smoky-glass)`}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M 345 76 C 252 78, 194 142, 194 224 C 194 308, 258 370, 356 368 C 445 366, 512 292, 568 222 C 616 162, 650 112, 676 80"
        fill="none"
        stroke="#fff9e2"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Golden Glowing Highlight Dots / Flares */}
      <circle cx="188" cy="222" r="7" fill="#ffffff" filter="drop-shadow(0 0 6px #f7df94)" />
      <circle cx="340" cy="74" r="6" fill="#ffffff" filter="drop-shadow(0 0 6px #f7df94)" />
      <circle cx="568" cy="222" r="8" fill="#ffffff" filter="drop-shadow(0 0 8px #f7df94)" />
    </svg>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center justify-center ${className}`}>{EmblemSVG}</div>;
  }

  return (
    <div className={`inline-flex items-center space-x-3 select-none ${className}`}>
      <div className="shrink-0 flex items-center justify-center">{EmblemSVG}</div>
      <div className="flex flex-col justify-center leading-none">
        <span
          className={`font-black tracking-wider uppercase bg-gradient-to-b dark:from-white dark:via-[#f6e6bc] dark:via-[44%] dark:to-[#9c7b44] from-[#0f172a] via-[#a16207] via-[44%] to-[#b45309] bg-clip-text text-transparent font-['Montserrat',sans-serif] ${currentSize.textClass}`}
          style={{
            WebkitTextStroke: '0.4px rgba(240, 185, 11, 0.3)',
          }}
        >
          OENEXA
        </span>
        {subtitle && (
          <span
            className={`font-semibold tracking-[0.38em] text-slate-500 dark:text-[#d8d6ce]/80 uppercase mt-0.5 font-['Montserrat',sans-serif] ${currentSize.subClass}`}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default OenexaLogo;
