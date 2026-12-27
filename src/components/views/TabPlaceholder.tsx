import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SHELL_NAV_ITEMS, type NavTabId } from '../../types/shell';

interface TabPlaceholderProps {
  tabId: Exclude<NavTabId, 'bizview'>;
  onResetAllData?: () => void;
}

export function TabPlaceholder({ tabId, onResetAllData }: TabPlaceholderProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const item = SHELL_NAV_ITEMS.find((entry) => entry.id === tabId);
  const title = item ? item.label : tabId;

  return (
    <section
      aria-label={`${title} section`}
      className="flex min-h-[320px] flex-col justify-between rounded-[14px] border border-dashed border-[#D4DAE4] bg-[#F6F8FB] p-5 sm:p-6"
    >
      <div>
        <h1 className="text-[19px] font-semibold text-[#1A1F2C]">
          {title}
        </h1>
        <p className="mt-2 max-w-[54ch] text-[13.5px] leading-relaxed text-[#5B6472]">
          This section is part of SmartHub Vyapar. Detailed {title.toLowerCase()} controls aren&apos;t available here yet.
        </p>

        {tabId === 'profile' && onResetAllData && (
          <div className="mt-6 rounded-[12px] border border-[#E2E6EE] bg-white p-4">
            <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
              Saved preferences &amp; history
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#5B6472]">
              Saved support requests, Daily Closing settings, supplier context, Ask Vyapar chats, and insurance form progress stay on this browser. Reset clears them back to defaults.
            </p>

            {confirmReset ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#C93B3B] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#AE3131] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C93B3B]/40"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex h-9 items-center rounded-[8px] border border-[#D4DAE4] bg-white px-3.5 text-[12.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D4DAE4] bg-white px-3.5 text-[12.5px] font-semibold text-[#343B48] transition-colors hover:border-[#1349C5] hover:text-[#1349C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                <span>Reset saved data</span>
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mt-8 text-[12px] text-[#5B6472]">
        No live account or payment actions are connected in this section.
      </p>
    </section>
  );
}
