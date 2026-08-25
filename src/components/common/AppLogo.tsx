import React from 'react';

interface AppLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'icon' | 'full' | 'horizontal' | 'badge';
  customLogoUrl?: string;
  customName?: string;
  customSubtitle?: string;
  className?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 'md',
  variant = 'full',
  customLogoUrl,
  customName = 'চাঁদপুর হিজামা সেন্টার',
  customSubtitle = 'সুন্নাহ ও আধুনিক কাপিং থেরাপি',
  className = '',
}) => {
  // If user provided a custom uploaded image from gallery/device
  if (customLogoUrl && customLogoUrl.trim().length > 0) {
    const imgSizeClasses = {
      xs: 'w-7 h-7 rounded-lg',
      sm: 'w-9 h-9 rounded-xl',
      md: 'w-11 h-11 rounded-xl',
      lg: 'w-16 h-16 rounded-2xl',
      xl: 'w-24 h-24 rounded-3xl',
    };

    if (variant === 'icon') {
      return (
        <div
          className={`overflow-hidden border border-emerald-300/60 shadow-xs ring-2 ring-emerald-500/10 bg-white flex items-center justify-center shrink-0 ${imgSizeClasses[size]} ${className}`}
        >
          <img
            src={customLogoUrl}
            alt={customName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div
          className={`overflow-hidden border border-emerald-300/60 shadow-md ring-2 ring-emerald-500/10 bg-white flex items-center justify-center shrink-0 ${imgSizeClasses[size]}`}
        >
          <img
            src={customLogoUrl}
            alt={customName}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-slate-900 leading-tight text-sm sm:text-base tracking-tight">
              {customName}
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-emerald-300">
              সুন্নাহ
            </span>
          </div>
          <p className="text-[11px] text-emerald-700 font-medium leading-none mt-0.5">
            {customSubtitle}
          </p>
        </div>
      </div>
    );
  }

  // Premium Arabic Islamic Calligraphy & Cupping Jar Vector Emblem
  const iconDimensions = {
    xs: { box: 'w-7 h-7', viewBox: '0 0 100 100', iconSize: 28 },
    sm: { box: 'w-9 h-9', viewBox: '0 0 100 100', iconSize: 36 },
    md: { box: 'w-11 h-11', viewBox: '0 0 100 100', iconSize: 44 },
    lg: { box: 'w-16 h-16', viewBox: '0 0 100 100', iconSize: 64 },
    xl: { box: 'w-24 h-24', viewBox: '0 0 100 100', iconSize: 96 },
  };

  const currentDim = iconDimensions[size];

  const VectorIcon = (
    <div
      className={`${currentDim.box} rounded-2xl bg-gradient-to-br from-emerald-900 via-teal-800 to-emerald-950 p-1 flex items-center justify-center text-white shadow-md shadow-emerald-900/30 border border-emerald-500/40 relative overflow-hidden shrink-0 group`}
    >
      {/* Background Islamic Star Aura */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(52,211,153,0.35),transparent_70%)] pointer-events-none" />

      {/* SVG Emblem */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full relative z-10 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A7F3D0" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>

        {/* Outer Circular Ring with Islamic geometry dots */}
        <circle
          cx="60"
          cy="60"
          r="54"
          stroke="url(#goldGrad)"
          strokeWidth="2"
          strokeDasharray="4 2"
          opacity="0.8"
        />

        {/* Crescent Moon Arc */}
        <path
          d="M78 28C64 30 52 42 52 58C52 74 64 86 78 88C56 94 36 78 36 58C36 38 56 22 78 28Z"
          fill="url(#goldGrad)"
          opacity="0.25"
        />

        {/* Cupping Glass Dome Silhouette */}
        <path
          d="M40 76C40 50 48 38 60 38C72 38 80 50 80 76C75 78 65 79 60 79C55 79 45 78 40 76Z"
          stroke="url(#goldGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="url(#emeraldGrad)"
          fillOpacity="0.15"
        />
        {/* Cup Top Valve Ring */}
        <ellipse
          cx="60"
          cy="36"
          rx="9"
          ry="3.5"
          stroke="url(#goldGrad)"
          strokeWidth="2"
          fill="#064E3B"
        />
        {/* Suction pin */}
        <line
          x1="60"
          y1="32"
          x2="60"
          y2="24"
          stroke="url(#goldGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="60" cy="22" r="2.5" fill="url(#goldGrad)" />

        {/* Central Arabic Calligraphy: "الحجامة" */}
        <text
          x="60"
          y="68"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="22"
          fontFamily="'Traditional Arabic', 'Scheherazade New', 'Amiri', 'Lateef', serif"
          fontWeight="bold"
          letterSpacing="0.5"
          className="select-none"
        >
          الحِجَامَة
        </text>

        {/* Healing Glow Droplet */}
        <circle cx="60" cy="50" r="2" fill="#FDE047" />
        <path
          d="M60 44 C60 44 57 48 57 50 C57 52 58.5 53.5 60 53.5 C61.5 53.5 63 52 63 50 C63 48 60 44 60 44 Z"
          fill="url(#goldGrad)"
          opacity="0.9"
        />
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return VectorIcon;
  }

  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-emerald-950/80 border border-emerald-500/30 text-white ${className}`}>
        {VectorIcon}
        <div>
          <div className="text-xs font-bold text-amber-300 font-arabic leading-none">
            الحِجَامَة النَّبَوِيَّة
          </div>
          <div className="text-xs font-bold text-white mt-0.5">
            {customName}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {VectorIcon}

      <div className="flex flex-col">
        {/* Arabic Calligraphy header */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs sm:text-sm font-bold text-amber-700 font-arabic tracking-wide leading-none">
            الحِجَامَة
          </span>
          <span className="w-1 h-1 rounded-full bg-amber-400"></span>
          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">
            Al-Hijama Sunnah Care
          </span>
        </div>

        {/* Center Main Bengali Name */}
        <h1 className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight tracking-tight mt-0.5">
          {customName}
        </h1>

        {/* Subtitle / Tagline */}
        <p className="text-[11px] text-emerald-700 font-medium leading-tight">
          {customSubtitle}
        </p>
      </div>
    </div>
  );
};
