import React from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from '../common/OenexaLogo';

const HeroSection: React.FC = () => {
  return (
    <div className="flex flex-col space-y-8 max-w-xl">
      {/* Brand Badge */}
      <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-brand-yellow/15 via-[#e5c172]/10 to-transparent border border-brand-yellow/30 text-brand-yellow text-xs font-semibold tracking-wider uppercase w-max backdrop-blur-sm">
        <OenexaLogo variant="icon" size={22} glow={false} />
        <span className="text-text-secondary/60 font-medium">|</span>
        <span className="bg-gradient-to-r from-[#ffe599] to-[#d4af37] bg-clip-text text-transparent font-bold">
          INSTITUTIONAL DIGITAL ASSET TERMINAL
        </span>
      </div>

      <div className="space-y-2">
        <h1 className="text-[3.5rem] sm:text-[4rem] leading-tight font-extrabold text-brand-yellow font-sans tracking-tight">
          327,141,065
        </h1>
        <h1 className="text-[3.5rem] sm:text-[4rem] leading-tight font-extrabold text-text-primary uppercase tracking-tight">
          Users<br/>Trust Us
        </h1>
        <p className="text-lg sm:text-xl text-text-secondary mt-4 max-w-lg">
          Sub-millisecond order matching, deep liquidity pools, and next-generation sovereign custody.
        </p>
      </div>

      <div className="flex space-x-12 mt-6">
        <div className="flex flex-col">
          <div className="flex items-center text-brand-yellow">
            <span className="text-2xl mr-2">🌾</span>
            <span className="font-bold text-xl">No.1</span>
            <span className="text-2xl ml-2">🌾</span>
          </div>
          <span className="text-text-secondary text-sm mt-1">Customer Assets</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center text-brand-yellow">
            <span className="text-2xl mr-2">🌾</span>
            <span className="font-bold text-xl">No.1</span>
            <span className="text-2xl ml-2">🌾</span>
          </div>
          <span className="text-text-secondary text-sm mt-1">Trading Volume</span>
        </div>
      </div>

      <div className="flex items-center space-x-4 mt-6 bg-bg-panel/80 backdrop-blur-md border border-border p-2 rounded-xl shadow-lg">
        <div className="flex-1 flex items-center px-4 bg-[#1e2026] rounded-lg text-sm text-text-secondary h-12">
          <span className="mr-3 text-lg">🛡️</span>
          Industry-Leading 1:1 Asset Reserve Security
        </div>
        <Link to="/register" className="h-12 flex items-center px-8 bg-brand-yellow text-bg-panel font-bold rounded-lg hover:bg-yellow-400 transition-colors shadow-md">
          Sign Up
        </Link>
      </div>

      <div className="flex items-center space-x-4 mt-4">
        <button className="w-12 h-12 bg-bg-panel/80 backdrop-blur border border-border rounded-xl flex items-center justify-center hover:bg-bg-hover hover:border-brand-yellow/40 transition-colors">
          <span className="text-xl font-bold text-blue-400">G</span>
        </button>
        <button className="w-12 h-12 bg-bg-panel/80 backdrop-blur border border-border rounded-xl flex items-center justify-center hover:bg-bg-hover hover:border-brand-yellow/40 transition-colors">
          <span className="text-xl font-bold text-white"></span>
        </button>
        <button className="w-12 h-12 bg-bg-panel/80 backdrop-blur border border-border rounded-xl flex items-center justify-center hover:bg-bg-hover hover:border-brand-yellow/40 transition-colors">
          <span className="text-xl font-bold text-text-primary">QR</span>
        </button>
      </div>
    </div>
  );
};

export default HeroSection;
