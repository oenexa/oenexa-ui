import React from 'react';

export const AppDownloadPopover: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      onMouseLeave={onClose}
      className="absolute top-full right-0 mt-2 w-64 bg-[#11141A] border border-[#1F242D] rounded-2xl shadow-2xl p-4 z-50 backdrop-blur-xl animate-in fade-in slide-in-from-top-1 duration-150 text-center"
    >
      <div className="font-bold text-sm text-white mb-1">Download OENEXA App</div>
      <p className="text-[11px] text-[#848E9C] mb-3">
        Scan to trade multi-assets on iOS, Android & Desktop
      </p>

      {/* Stylized QR Code Container */}
      <div className="mx-auto w-36 h-36 bg-white p-2 rounded-xl flex items-center justify-center shadow-inner">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {/* Outer anchor squares */}
          <rect x="5" y="5" width="28" height="28" fill="#000000" rx="3" />
          <rect x="9" y="9" width="20" height="20" fill="#FFFFFF" rx="2" />
          <rect x="13" y="13" width="12" height="12" fill="#000000" rx="1" />

          <rect x="67" y="5" width="28" height="28" fill="#000000" rx="3" />
          <rect x="71" y="9" width="20" height="20" fill="#FFFFFF" rx="2" />
          <rect x="75" y="13" width="12" height="12" fill="#000000" rx="1" />

          <rect x="5" y="67" width="28" height="28" fill="#000000" rx="3" />
          <rect x="9" y="71" width="20" height="20" fill="#FFFFFF" rx="2" />
          <rect x="13" y="75" width="12" height="12" fill="#000000" rx="1" />

          {/* Data matrix dots */}
          <rect x="38" y="10" width="8" height="8" fill="#000000" />
          <rect x="50" y="12" width="6" height="6" fill="#000000" />
          <rect x="38" y="24" width="6" height="6" fill="#000000" />
          <rect x="48" y="22" width="10" height="6" fill="#000000" />
          <rect x="12" y="42" width="8" height="6" fill="#000000" />
          <rect x="25" y="40" width="12" height="8" fill="#000000" />
          <rect x="42" y="42" width="16" height="16" fill="#000000" rx="2" />
          <rect x="68" y="42" width="8" height="8" fill="#000000" />
          <rect x="80" y="40" width="12" height="10" fill="#000000" />
          <rect x="40" y="68" width="10" height="8" fill="#000000" />
          <rect x="55" y="66" width="6" height="12" fill="#000000" />
          <rect x="70" y="72" width="12" height="8" fill="#000000" />
          <rect x="86" y="68" width="6" height="16" fill="#000000" />
        </svg>
      </div>

      <div className="flex items-center justify-center space-x-2 mt-3 text-[10px] text-[#848E9C] font-semibold">
        <span>iOS</span>
        <span>•</span>
        <span>Android</span>
        <span>•</span>
        <span>macOS</span>
        <span>•</span>
        <span>Windows</span>
      </div>
    </div>
  );
};

export default AppDownloadPopover;
