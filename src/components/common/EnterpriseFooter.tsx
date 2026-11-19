import React from 'react';
import { Link } from 'react-router-dom';
import { OenexaLogo } from './OenexaLogo';

export const EnterpriseFooter: React.FC = () => {
  return (
    <footer className="w-full bg-[#000000] border-t border-[#1F242D] pt-12 pb-8 px-4 sm:px-6 relative z-10 text-xs">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* 5-Column Navigation Matrix */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 text-[#848E9C]">
          {/* Column 1: About OENEXA */}
          <div className="space-y-3">
            <div className="font-bold text-white text-xs uppercase tracking-wider">
              About OENEXA
            </div>
            <ul className="space-y-2">
              <li><Link to="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link to="/markets" className="hover:text-white transition-colors">Proof of Reserves</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Protection Fund ($350M+)</Link></li>
              <li><Link to="/docs" className="hover:text-white transition-colors">Post-Quantum Whitepaper</Link></li>
              <li><Link to="/careers" className="hover:text-white transition-colors">Careers & Labs</Link></li>
            </ul>
          </div>

          {/* Column 2: Products */}
          <div className="space-y-3">
            <div className="font-bold text-white text-xs uppercase tracking-wider">
              Products
            </div>
            <ul className="space-y-2">
              <li><Link to="/trade?type=spot" className="hover:text-white transition-colors">Spot Exchange</Link></li>
              <li><Link to="/trade?type=futures" className="hover:text-white transition-colors">Perpetual Futures</Link></li>
              <li><Link to="/markets?category=Stocks" className="hover:text-white transition-colors">Tokenized TradFi Equities</Link></li>
              <li><a href="https://ai.oenexa.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#00F0FF] transition-colors flex items-center gap-1"><span>AI Strategy Swarms</span><span>↗</span></a></li>
              <li><a href="https://wallet.oenexa.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#00F0FF] transition-colors flex items-center gap-1"><span>Sovereign Wallet</span><span>↗</span></a></li>
            </ul>
          </div>

          {/* Column 3: Buy Crypto */}
          <div className="space-y-3">
            <div className="font-bold text-white text-xs uppercase tracking-wider">
              Buy Crypto
            </div>
            <ul className="space-y-2">
              <li><Link to="/trade?tab=buy&rail=sepa" className="hover:text-white transition-colors">SEPA Instant EUR</Link></li>
              <li><Link to="/trade?tab=buy&rail=swift" className="hover:text-white transition-colors">SWIFT USD On-Ramp</Link></li>
              <li><Link to="/trade?tab=buy&rail=card" className="hover:text-white transition-colors">Credit / Debit Card</Link></li>
              <li><Link to="/trade?tab=buy&rail=p2p" className="hover:text-white transition-colors">P2P Express</Link></li>
              <li><a href="https://pay.oenexa.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#00F0FF] transition-colors flex items-center gap-1"><span>OENEXA Pay Merchant</span><span>↗</span></a></li>
            </ul>
          </div>

          {/* Column 4: Support */}
          <div className="space-y-3">
            <div className="font-bold text-white text-xs uppercase tracking-wider">
              Support
            </div>
            <ul className="space-y-2">
              <li><Link to="/docs" className="hover:text-white transition-colors">24/7 VIP Help Center</Link></li>
              <li><Link to="/docs" className="hover:text-white transition-colors">API Documentation</Link></li>
              <li><Link to="/kyc" className="hover:text-white transition-colors">Trading Fee Schedule</Link></li>
              <li><Link to="/docs" className="hover:text-white transition-colors">Listing Application</Link></li>
              <li><Link to="/docs" className="hover:text-white transition-colors">Institutional Inquiries</Link></li>
            </ul>
          </div>

          {/* Column 5: Legal & Security */}
          <div className="space-y-3">
            <div className="font-bold text-white text-xs uppercase tracking-wider">
              Legal & Security
            </div>
            <ul className="space-y-2">
              <li><Link to="/security" className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Risk Disclosure Notice</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">NIST PQC Security Audit</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Law Enforcement Requests</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Brand, Copyright, and System Status Indicator */}
        <div className="pt-8 border-t border-[#1F242D] flex flex-col md:flex-row items-center justify-between gap-4 text-[#848E9C]">
          <div className="flex items-center space-x-3">
            <OenexaLogo variant="icon" size={20} glow={false} />
            <span className="font-bold text-white tracking-wider">OENEXA</span>
            <span>&copy; {new Date().getFullYear()} OENEXA Sovereign Global Exchange. All rights reserved.</span>
          </div>

          {/* Real-time Institutional Status Pill */}
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#11141A] border border-[#1F242D] text-[11px] font-mono select-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white font-semibold">All Systems Operational</span>
            <span className="text-[#848E9C]">·</span>
            <span className="text-emerald-400 font-bold">12ms Latency</span>
            <span className="text-[#848E9C]">·</span>
            <span className="text-[#00F0FF] font-bold">PQ-Custody Active</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default EnterpriseFooter;
