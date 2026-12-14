import React from 'react';

/**
 * 1. Stylized Doctor Doom Iron Faceplate & Hooded Crest SVG
 * Metallic titanium plates + glowing #10B981 emerald eye & rune aura.
 */
export const DoomFaceplateCrest: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => (
  <svg
    viewBox="0 0 120 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="doomHood" x1="20" y1="8" x2="100" y2="112" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#065F46" />
        <stop offset="55%" stopColor="#064E3B" />
        <stop offset="100%" stopColor="#022C22" />
      </linearGradient>
      <linearGradient id="doomTitanium" x1="34" y1="24" x2="86" y2="102" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E2E8F0" />
        <stop offset="45%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#334155" />
      </linearGradient>
      <linearGradient id="doomCheekShadow" x1="60" y1="30" x2="60" y2="105" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <filter id="emeraldGlow" x="-30%" y="-30%" width="160%" height="160%">
        <feGaussianBlur stdDeviation="2.8" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* Outer HUD octagon */}
    <polygon
      points="60,4 102,22 116,60 102,98 60,116 18,98 4,60 18,22"
      fill="#080C14"
      stroke="#10B981"
      strokeOpacity="0.45"
      strokeWidth="1.5"
    />
    {/* Hooded cowl silhouette */}
    <path
      d="M60 12 C34 12 20 34 20 62 L24 98 L60 110 L96 98 L100 62 C100 34 86 12 60 12 Z"
      fill="url(#doomHood)"
      stroke="#34D399"
      strokeOpacity="0.55"
      strokeWidth="1.2"
    />
    {/* Inner dark hood recess */}
    <path
      d="M60 20 C40 20 30 38 30 62 L34 90 L60 101 L86 90 L90 62 C90 38 80 20 60 20 Z"
      fill="#090D16"
    />
    {/* Brushed Titanium Faceplate */}
    <path
      d="M60 24 L80 34 L82 66 L73 91 L60 97 L47 91 L38 66 L40 34 Z"
      fill="url(#doomTitanium)"
      stroke="#CBD5E1"
      strokeOpacity="0.6"
      strokeWidth="1"
    />
    {/* Center plate bevel & rivets */}
    <path d="M60 24 L60 97" stroke="#1E293B" strokeWidth="1.2" strokeOpacity="0.65" />
    <path
      d="M40 34 L48 56 L47 91 M80 34 L72 56 L73 91"
      stroke="url(#doomCheekShadow)"
      strokeWidth="1.2"
      strokeOpacity="0.7"
    />
    {/* Forehead rune */}
    <polygon
      points="60,29 64,36 60,43 56,36"
      fill="#10B981"
      filter="url(#emeraldGlow)"
    />
    {/* Glowing Emerald Eyes */}
    <path
      d="M43 49 L55 52 L53 56 L44 54 Z"
      fill="#34D399"
      filter="url(#emeraldGlow)"
    />
    <path
      d="M77 49 L65 52 L67 56 L76 54 Z"
      fill="#34D399"
      filter="url(#emeraldGlow)"
    />
    {/* Ventilated respirator grille */}
    <rect x="49" y="69" width="22" height="17" rx="3" fill="#0F172A" stroke="#475569" strokeWidth="1" />
    <line x1="53" y1="71" x2="53" y2="84" stroke="#64748B" strokeWidth="1.4" />
    <line x1="57.5" y1="71" x2="57.5" y2="84" stroke="#64748B" strokeWidth="1.4" />
    <line x1="62.5" y1="71" x2="62.5" y2="84" stroke="#64748B" strokeWidth="1.4" />
    <line x1="67" y1="71" x2="67" y2="84" stroke="#64748B" strokeWidth="1.4" />
    {/* Forehead & temple rivets */}
    <circle cx="43" cy="37" r="1.4" fill="#1E293B" />
    <circle cx="77" cy="37" r="1.4" fill="#1E293B" />
    <circle cx="43" cy="64" r="1.4" fill="#1E293B" />
    <circle cx="77" cy="64" r="1.4" fill="#1E293B" />
  </svg>
);

/**
 * 2. Animated Iron Man Arc Reactor Core SVG for Credit Wallet Balance Ring
 */
export const ArcReactorRing: React.FC<{
  balance: number;
  reconciled: boolean;
}> = ({ balance, reconciled }) => {
  const maxVisual = 20;
  const pct = Math.min(1, Math.max(0.08, balance / maxVisual));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct);

  return (
    <div className="relative flex items-center justify-center w-44 h-44 select-none">
      <svg viewBox="0 0 160 160" className="w-full h-full" aria-hidden="true">
        <defs>
          <radialGradient id="arcCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#06B6D4" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="80" cy="80" r="76" fill="url(#arcCoreGlow)" />

        {/* Outer Stark Gold ticks */}
        <g className="animate-reactor-slow">
          <circle
            cx="80"
            cy="80"
            r="72"
            fill="none"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="4 10"
          />
        </g>

        {/* Track */}
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth="8"
        />

        {/* Active Cyan Arc */}
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#06B6D4"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 80 80)"
          className="transition-all duration-700"
        />

        {/* Inner rotating segments */}
        <g className="animate-reactor-reverse">
          <circle
            cx="80"
            cy="80"
            r="51"
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="16 8 4 8"
          />
        </g>

        {/* Inner metallic core ring */}
        <circle
          cx="80"
          cy="80"
          r="43"
          fill="none"
          stroke="#334155"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
          ARC CORE
        </span>
        <span className="text-4xl font-bold tabular-nums-mono text-slate-900 dark:text-white leading-tight">
          {balance}
        </span>
        <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Credits
        </span>
        <span
          className={`mt-1 inline-flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded ${
            reconciled
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/15 text-rose-500'
          }`}
        >
          {reconciled ? 'SYNC OK' : 'DRIFT'}
        </span>
      </div>
    </div>
  );
};

/**
 * 3. Subtle Spider-Man Web-Tech Corner Mesh SVG (5-8% opacity backdrop accent)
 */
export const SpiderWebTechMesh: React.FC<{ className?: string }> = ({
  className = 'w-64 h-64',
}) => (
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g stroke="#06B6D4" strokeWidth="1" strokeOpacity="0.85">
      <line x1="240" y1="0" x2="20" y2="40" />
      <line x1="240" y1="0" x2="40" y2="110" />
      <line x1="240" y1="0" x2="90" y2="180" />
      <line x1="240" y1="0" x2="160" y2="220" />
      <line x1="240" y1="0" x2="215" y2="235" />
      <path d="M195 8 Q200 35 232 45" />
      <path d="M150 18 Q162 65 224 85" />
      <path d="M100 30 Q120 105 210 135" />
      <path d="M55 45 Q85 145 190 190" />
    </g>
    <circle cx="240" cy="0" r="6" fill="#EF4444" fillOpacity="0.6" />
  </svg>
);

/**
 * 4. Mystic Emerald Rune Seal SVG for Reconciled Ledger & Booking Receipts
 */
export const MysticRuneSeal: React.FC<{ className?: string }> = ({
  className = 'w-5 h-5',
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="20" cy="20" r="17" stroke="#10B981" strokeWidth="1.75" strokeDasharray="4 2" />
    <polygon points="20,6 32,20 20,34 8,20" stroke="#34D399" strokeWidth="1.5" fill="#10B981" fillOpacity="0.14" />
    <path d="M14.5 20.5 L18.5 24.5 L26 16" stroke="#34D399" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
