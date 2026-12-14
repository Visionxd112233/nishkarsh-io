import { useEffect, useState } from 'react';
import { getActiveLearnerBookings, getMemberBalance } from './engine/skillSwapEngine';
import type { SkillOffer } from './engine/types';
import { useSkillSwapStore } from './hooks/useSkillSwapStore';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';
import { TopNavBar, type NavTab } from './components/layout/TopNavBar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { HeroTelemetryBanner } from './components/layout/HeroTelemetryBanner';
import { ToastBanner } from './components/layout/ToastBanner';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { BookingModal } from './components/booking/BookingModal';
import { WalletView } from './components/wallet/WalletView';
import { MySessionsView } from './components/sessions/MySessionsView';
import { MentorDeskView } from './components/mentor/MentorDeskView';

export function App() {
  const {
    state,
    now,
    toasts,
    dismissToast,
    switchMember,
    resetDemo,
    bookSlot,
    cancelBooking,
    completeBooking,
    rateBooking,
    createOffer,
  } = useSkillSwapStore();

  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const activeBalance = getMemberBalance(state, state.activeMemberId);
  const activeSessionsCount = getActiveLearnerBookings(
    state,
    state.activeMemberId
  ).length;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F3F5F8] dark:bg-[#090B0E] text-slate-900 dark:text-slate-100">
      <TopNavBar
        state={state}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onSwitchMember={switchMember}
        onResetDemo={resetDemo}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <div className="flex-1 min-w-0 flex flex-col pb-24 md:pb-8">
        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-5 sm:pt-6">
          {activeTab === 'marketplace' && (
            <>
              <HeroTelemetryBanner
                state={state}
                now={now}
                onOpenWallet={() => setActiveTab('wallet')}
              />
              <MarketplaceView
                state={state}
                now={now}
                onSelectOffer={setSelectedOffer}
              />
            </>
          )}

          {activeTab === 'wallet' && <WalletView state={state} />}

          {activeTab === 'sessions' && (
            <MySessionsView
              state={state}
              now={now}
              onCancel={cancelBooking}
              onRate={rateBooking}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorDeskView
              state={state}
              now={now}
              onCreateOffer={createOffer}
              onCompleteBooking={completeBooking}
            />
          )}
        </main>

        <footer className="max-w-6xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-10 pb-4 text-center text-xs text-slate-500 dark:text-slate-500 font-mono">
          Nishkarsh IO • Roll No: 2601010011 • Teach one hour. Learn one hour.
        </footer>
      </div>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        balance={activeBalance}
        activeSessions={activeSessionsCount}
      />

      <BookingModal
        offer={selectedOffer}
        state={state}
        now={now}
        onClose={() => setSelectedOffer(null)}
        onBookSlot={bookSlot}
      />

      <ToastBanner toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
