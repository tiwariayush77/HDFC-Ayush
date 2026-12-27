import { useEffect, useState, type ReactNode } from 'react';
import type { NavTabId } from '../../types/shell';
import { AppHeader } from './AppHeader';
import { AskVyaparFab } from './AskVyaparFab';
import { BottomNav } from './BottomNav';
import { DateSelector } from './DateSelector';

interface AppShellProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  onHelpClick: () => void;
  onNotificationsClick: () => void;
  onPreviousDateClick: () => void;
  onAskVyaparClick: () => void;
  noticeMessage?: string | null;
  children: ReactNode;
}

const SCROLL_COLLAPSE_THRESHOLD = 96;

export function AppShell({
  activeTab,
  onSelectTab,
  onHelpClick,
  onNotificationsClick,
  onPreviousDateClick,
  onAskVyaparClick,
  noticeMessage,
  children,
}: AppShellProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > SCROLL_COLLAPSE_THRESHOLD);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Reset scroll position when switching primary tabs
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setIsScrolled(false);
  }, [activeTab]);

  // Expanded Ask Vyapar pill only at the top of BizView; collapsed on scroll or other tabs
  const isAskExpanded = activeTab === 'bizview' && !isScrolled;

  return (
    <div className="min-h-screen bg-[#F6F7FA] text-[#1A1F2C] sm:bg-[#E9EDF3]">
      <AppHeader
        onHelpClick={onHelpClick}
        onNotificationsClick={onNotificationsClick}
      />

      {activeTab === 'bizview' && (
        <DateSelector
          canGoNext={false}
          onPrevious={onPreviousDateClick}
        />
      )}

      {/* Centred mobile-first content column — no phone frame or device chrome */}
      <main className="mx-auto min-h-[calc(100vh-124px)] w-full max-w-[430px] bg-white px-4 pb-28 pt-4 sm:shadow-[0_0_0_1px_#DCE2EC]">
        {children}
      </main>

      {/* Transient quiet feedback toast (only visible briefly after clicking deferred shell controls) */}
      {noticeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-[132px] z-50 flex justify-center px-4"
        >
          <div className="max-w-[420px] rounded-xl bg-[#1A1F2C]/92 px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-lg">
            {noticeMessage}
          </div>
        </div>
      )}

      <AskVyaparFab expanded={isAskExpanded} onClick={onAskVyaparClick} />

      <BottomNav activeTab={activeTab} onSelectTab={onSelectTab} />
    </div>
  );
}
