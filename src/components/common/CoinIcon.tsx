import React, { useState } from 'react';

export interface CoinIconProps {
  symbol: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | number;
  className?: string;
  logoUrl?: string;
}

const sizeMap = {
  xs: 18,
  sm: 24,
  md: 32,
  lg: 40,
};

export const CoinIcon: React.FC<CoinIconProps> = ({
  symbol,
  size = 'sm',
  className = '',
  logoUrl,
}) => {
  const pixelSize = typeof size === 'number' ? size : sizeMap[size] || 24;
  const sym = symbol.toUpperCase();
  const [imgError, setImgError] = useState(false);

  // If a high-res CDN logoUrl is passed and hasn't failed to load, render it
  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={`${sym} logo`}
        width={pixelSize}
        height={pixelSize}
        onError={() => setImgError(true)}
        className={`rounded-full shrink-0 object-contain ${className}`}
        style={{ width: pixelSize, height: pixelSize }}
        loading="lazy"
      />
    );
  }

  // Vector SVG definitions for major crypto assets
  switch (sym) {
    case 'BTC':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#F7931A" />
          <path
            fill="#FFF"
            d="M22.5 13.3c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.7-.4-.7 2.6c-.4-.1-.9-.2-1.4-.3l.7-2.7-1.7-.4-.7 2.7c-.4-.1-.7-.2-1.1-.3l-2.3-.6-.5 1.8s1.2.3 1.2.3c.7.2.8.6.8.9l-.8 3.2c0 0 .1 0 .2.1-.1 0-.1 0-.2-.1l-1.1 4.5c-.1.2-.3.6-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.5c.4.1.8.2 1.2.3l-.7 2.8 1.7.4.7-2.7c.5.1.9.2 1.4.3l-.7 2.7 1.7.4.7-2.8c2.9.5 5.1.3 6-2.3.8-2.1 0-3.3-1.5-4.1 1.1-.3 1.9-1 2.1-2.4zm-3.7 5.2c-.5 2.1-4.1 1-5.3.7l.9-3.7c1.2.3 4.9.9 4.4 3zm.5-5.3c-.5 1.9-3.5.9-4.5.7l.9-3.4c1 .2 4.1.7 3.6 2.7z"
          />
        </svg>
      );

    case 'ETH':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <g fill="#FFF">
            <path opacity=".6" d="M16.5 4v8.9l7.5 3.3z" />
            <path d="M16.5 4L9 16.2l7.5-3.3z" />
            <path opacity=".6" d="M16.5 21.9v6.1L24 17.5z" />
            <path d="M16.5 28v-6.1L9 17.5z" />
            <path opacity=".2" d="M16.5 20.6l7.5-4.4-7.5-3.3z" />
            <path opacity=".6" d="M9 16.2l7.5 4.4v-7.7z" />
          </g>
        </svg>
      );

    case 'USDT':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#26A17B" />
          <path
            fill="#FFF"
            d="M17.9 14.8v-2.3h5.7V9H8.4v3.5h5.7v2.3c-4.8.2-8.5 1.2-8.5 2.4s3.7 2.2 8.5 2.4v7.4h3.8v-7.4c4.8-.2 8.5-1.2 8.5-2.4s-3.7-2.2-8.5-2.4zm0 4.1c-3.7 0-6.7-.6-6.7-1.5s3-1.5 6.7-1.5 6.7.6 6.7 1.5-3 1.5-6.7 1.5z"
          />
        </svg>
      );

    case 'USDC':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#2775CA" />
          <path
            fill="#FFF"
            d="M16 5.5A10.5 10.5 0 1 0 26.5 16 10.5 10.5 0 0 0 16 5.5zm0 18.2a7.7 7.7 0 1 1 7.7-7.7 7.7 7.7 0 0 1-7.7 7.7zm.8-12.8a2.5 2.5 0 0 0-2.3 1.5l1.6.7a1 1 0 0 1 .7-.4.9.9 0 0 1 .9.9 1 1 0 0 1-.5.9l-1.5.7a2.5 2.5 0 0 0-1.4 2.3 2.5 2.5 0 0 0 1.9 2.4v1.1h1.4v-1.1a2.6 2.6 0 0 0 2.4-1.8l-1.6-.7a1.1 1.1 0 0 1-.8.6 1 1 0 0 1-1-.9 1 1 0 0 1 .6-.9l1.6-.7a2.5 2.5 0 0 0 1.5-2.3 2.5 2.5 0 0 0-2-2.4V9.8h-1.4v1.1z"
          />
        </svg>
      );

    case 'SOL':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#000" />
          <defs>
            <linearGradient id="sol-g1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00FFA3" />
              <stop offset="100%" stopColor="#DC1FFF" />
            </linearGradient>
          </defs>
          <g fill="url(#sol-g1)">
            <path d="M8.5 20.4a.7.7 0 0 1 .5-.2h14a.7.7 0 0 1 .5 1.2l-3.2 3.2a.7.7 0 0 1-.5.2h-14a.7.7 0 0 1-.5-1.2l3.2-3.2z" />
            <path d="M8.5 7.4a.7.7 0 0 1 .5-.2h14a.7.7 0 0 1 .5 1.2l-3.2 3.2a.7.7 0 0 1-.5.2h-14a.7.7 0 0 1-.5-1.2l3.2-3.2z" />
            <path d="M23.5 13.9a.7.7 0 0 1-.5.2h-14a.7.7 0 0 1-.5-1.2l3.2-3.2a.7.7 0 0 1 .5-.2h14a.7.7 0 0 1 .5 1.2l-3.2 3.2z" />
          </g>
        </svg>
      );

    case 'BNB':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
          <path
            fill="#FFF"
            d="M16 6.5l3.2 3.2-5.9 5.9-3.2-3.2 5.9-5.9zm6.4 6.4l3.2 3.2-3.2 3.2-3.2-3.2 3.2-3.2zM9.6 16l3.2-3.2 3.2 3.2-3.2 3.2L9.6 16zm6.4 3.1l5.9 5.9-3.2 3.2-5.9-5.9 3.2-3.2zM6.4 12.9l3.2-3.2 3.2 3.2-3.2 3.2-3.2-3.2zm16 6.2l3.2-3.2 3.2 3.2-3.2 3.2-3.2-3.2z"
          />
        </svg>
      );

    case 'XRP':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#23292F" />
          <path
            fill="#FFF"
            d="M23.7 9h2.3l-5.6 5.4c-2.4 2.3-6.4 2.3-8.8 0L6 9h2.3l4.5 4.3c1.7 1.6 4.4 1.6 6.1 0L23.7 9zm-15.4 14H6l5.6-5.4c2.4-2.3 6.4-2.3 8.8 0l5.6 5.4h-2.3l-4.5-4.3c-1.7-1.6-4.4-1.6-6.1 0L8.3 23z"
          />
        </svg>
      );

    case 'TRX':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#EF0027" />
          <path
            fill="#FFF"
            d="M7 8l16 4-6 13L7 8zm2.4 2.1l11.7 3-3.6 8.2-8.1-11.2zm13.1 3.2l-3.2 7.3 3.2-3.2v-4.1z"
          />
        </svg>
      );

    case 'MATIC':
    case 'POL':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#8247E5" />
          <path
            fill="#FFF"
            d="M20.8 13.5l-3.9-2.2c-.6-.3-1.3-.3-1.9 0l-3.9 2.2c-.6.3-1 .9-1 1.6v4.5c0 .7.4 1.3 1 1.6l3.9 2.2c.6.3 1.3.3 1.9 0l3.9-2.2c.6-.3 1-.9 1-1.6v-4.5c0-.7-.4-1.3-1-1.6zm-1.8 5.6l-3 1.7-3-1.7v-3.4l3-1.7 3 1.7v3.4z"
          />
        </svg>
      );

    case 'DOGE':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <path
            fill="#FFF"
            d="M12.5 8h4.8c4.2 0 7.2 2.8 7.2 8s-3 8-7.2 8h-4.8V8zm4.7 13.5c2.6 0 4.4-1.9 4.4-5.5s-1.8-5.5-4.4-5.5h-2.1v11h2.1zm-7.2-6.5h8v2h-8v-2z"
          />
        </svg>
      );

    case 'ADA':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#0033AD" />
          <circle cx="16" cy="16" r="3.2" fill="#FFF" />
          <circle cx="16" cy="8.5" r="1.6" fill="#FFF" />
          <circle cx="16" cy="23.5" r="1.6" fill="#FFF" />
          <circle cx="8.5" cy="16" r="1.6" fill="#FFF" />
          <circle cx="23.5" cy="16" r="1.6" fill="#FFF" />
          <circle cx="10.7" cy="10.7" r="1.3" fill="#FFF" opacity=".8" />
          <circle cx="21.3" cy="21.3" r="1.3" fill="#FFF" opacity=".8" />
          <circle cx="10.7" cy="21.3" r="1.3" fill="#FFF" opacity=".8" />
          <circle cx="21.3" cy="10.7" r="1.3" fill="#FFF" opacity=".8" />
        </svg>
      );

    case 'AVAX':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#E84142" />
          <path
            fill="#FFF"
            d="M17.4 7.6c-.6-1-2.1-1-2.7 0l-7.9 14c-.6 1 .1 2.4 1.4 2.4h3.6c.7 0 1.4-.4 1.8-1l5.4-9.5c.3-.5.9-.5 1.2 0l2 3.6-2.4 4.3c-.4.7-.4 1.6 0 2.3.4.7 1.1 1.2 1.9 1.2h3.6c1.2 0 2-1.3 1.4-2.4l-9.8-14.9z"
          />
        </svg>
      );

    case 'DOT':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#E6007A" />
          <circle cx="16" cy="12" r="4.5" fill="#FFF" />
          <circle cx="16" cy="22" r="2.5" fill="#FFF" />
        </svg>
      );

    case 'LINK':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#375BD2" />
          <path
            fill="#FFF"
            d="M16 7l-7 4v10l7 4 7-4V11l-7-4zm4.2 12.5l-4.2 2.4-4.2-2.4v-4.9l4.2-2.4 4.2 2.4v4.9z"
          />
        </svg>
      );

    case 'ATOM':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#2E3148" />
          <circle cx="16" cy="16" r="2.5" fill="#FFF" />
          <ellipse cx="16" cy="16" rx="9" ry="3.5" stroke="#FFF" strokeWidth="1.2" fill="none" transform="rotate(30 16 16)" />
          <ellipse cx="16" cy="16" rx="9" ry="3.5" stroke="#FFF" strokeWidth="1.2" fill="none" transform="rotate(90 16 16)" />
          <ellipse cx="16" cy="16" rx="9" ry="3.5" stroke="#FFF" strokeWidth="1.2" fill="none" transform="rotate(150 16 16)" />
        </svg>
      );

    case 'SUI':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#2A82E4" />
          <path
            fill="#FFF"
            d="M16 6c-3.5 4.5-6.5 9-6.5 12.5 0 3.6 2.9 6.5 6.5 6.5s6.5-2.9 6.5-6.5C22.5 15 19.5 10.5 16 6zm0 17.5c-2.8 0-5-2.2-5-5 0-2.3 2.1-5.7 5-9.4 2.9 3.7 5 7.1 5 9.4 0 2.8-2.2 5-5 5z"
          />
        </svg>
      );

    case 'NEAR':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#111" />
          <path
            fill="#00EC97"
            d="M23.1 7.2c-.7-.4-1.6-.2-2.1.4l-7.2 10.5c-.2.3-.6.5-1 .5-.4 0-.8-.2-1-.5L9.3 14c-.6-.7-1.6-.8-2.3-.2-.7.6-.8 1.6-.2 2.3l2.5 3.1c1.2 1.5 3 2.3 4.9 2.3 1.9 0 3.7-.9 4.9-2.3L23.5 9.3c.5-.6.3-1.6-.4-2.1z"
          />
        </svg>
      );

    case 'LTC':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#345D9D" />
          <path
            fill="#FFF"
            d="M13.5 7.5h3.2v9.3l4.5-1.5-.7 2.4-3.8 1.3v2.5h7.2v2.8H10.3v-2.8h3.2V7.5z"
          />
        </svg>
      );

    case 'UNI':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#FF007A" />
          <path
            fill="#FFF"
            d="M11 9c1.5 0 2.8 1 3.2 2.4l1.8 6.6c.3 1.2 1.4 2 2.6 2h2.4v2h-2.4c-2.2 0-4.1-1.5-4.6-3.7l-1.8-6.6c-.2-.6-.7-1-1.3-1H9V9h2z"
          />
        </svg>
      );

    case 'PEPE':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#4AA32A" />
          <ellipse cx="12" cy="13" rx="3.5" ry="4" fill="#FFF" />
          <ellipse cx="20" cy="13" rx="3.5" ry="4" fill="#FFF" />
          <circle cx="12.5" cy="13" r="1.8" fill="#1A330F" />
          <circle cx="19.5" cy="13" r="1.8" fill="#1A330F" />
          <path d="M10 20c3 3 9 3 12 0" stroke="#FFF" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'SHIB':
      return (
        <svg width={pixelSize} height={pixelSize} viewBox="0 0 32 32" className={`shrink-0 ${className}`}>
          <circle cx="16" cy="16" r="16" fill="#FFA409" />
          <path fill="#FFF" d="M16 8l3 4.5h-6zM10 14l6 8 6-8-6-2z" />
          <circle cx="13" cy="16" r="1" fill="#442200" />
          <circle cx="19" cy="16" r="1" fill="#442200" />
        </svg>
      );

    default: {
      // Elegant branded fallback badge
      const colors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4'];
      const charCode = sym.charCodeAt(0) || 0;
      const bg = colors[charCode % colors.length];

      return (
        <div
          style={{ width: pixelSize, height: pixelSize }}
          className={`shrink-0 rounded-full flex items-center justify-center font-bold text-black select-none shadow-sm ${className}`}
        >
          <div
            className="w-full h-full rounded-full flex items-center justify-center font-black text-[10px]"
            style={{ backgroundColor: bg }}
          >
            {sym.slice(0, 3)}
          </div>
        </div>
      );
    }
  }
};

export default CoinIcon;
