import React from 'react';
import { Briefcase, CalendarCheck2, Coins, Store } from 'lucide-react';
import type { NavTab } from './TopNavBar';

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  balance: number;
  activeSessions: number;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  balance,
  activeSessions,
}) => {
  const items: { id: NavTab; label: string; icon: React.ReactNode; pill?: number }[] = [
    { id: 'marketplace', label: 'Market', icon: <Store className="w-4 h-4" /> },
    { id: 'wallet', label: 'Vault', icon: <Coins className="w-4 h-4" />, pill: balance },
    { id: 'sessions', label: 'Missions', icon: <CalendarCheck2 className="w-4 h-4" />, pill: activeSessions },
    { id: 'mentor', label: 'Mentors', icon: <Briefcase className="w-4 h-4" /> },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-2 inset-x-3 z-40 border-2 border-slate-300 dark:border-emerald-500/40 bg-white/95 dark:bg-[#0B0E14]/95 backdrop-blur-md px-1.5 py-1.5 shadow-comic-light dark:shadow-comic-dark"
    >
      <div className="grid grid-cols-4 gap-1">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center py-1.5 text-[10px] font-mono font-bold uppercase tracking-wider relative transition-colors ${
                active
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-b-2 border-emerald-500'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <div className="relative">
                {item.icon}
                {typeof item.pill === 'number' && (
                  <span className="absolute -top-1.5 -right-3 px-1 bg-rose-600 text-white text-[9px] font-mono leading-tight tabular-nums-mono">
                    {item.pill}
                  </span>
                )}
              </div>
              <span className="mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
