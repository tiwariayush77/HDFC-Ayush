import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import type { NavTabId } from '../../types/shell';

interface TabPlaceholderProps {
  tabId: Exclude<NavTabId, 'bizview'>;
  onResetAllData?: () => void;
}

export function TabPlaceholder({ tabId, onResetAllData }: TabPlaceholderProps) {
  const { t } = useLanguage();
  const [confirmReset, setConfirmReset] = useState(false);
  const title = t.nav[tabId];

  return (
    <section
      aria-label={title}
      className="flex min-h-[320px] flex-col justify-between rounded-[14px] border border-dashed border-[#D4DAE4] bg-[#F6F8FB] p-5 sm:p-6"
    >
      <div>
        <h1 className="text-[19px] font-semibold text-[#1A1F2C]">
          {title}
        </h1>
        <p className="mt-2 max-w-[54ch] text-[13.5px] leading-relaxed text-[#5B6472]">
          {formatTemplate(t.placeholders.subtitle, { section: title })}
        </p>

        {tabId === 'profile' && onResetAllData && (
          <div className="mt-6 rounded-[12px] border border-[#E2E6EE] bg-white p-4">
            <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
              {t.placeholders.profileDataTitle}
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#5B6472]">
              {t.placeholders.profileDataBody}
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
                  {t.common.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="inline-flex h-9 items-center rounded-[8px] border border-[#D4DAE4] bg-white px-3.5 text-[12.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                >
                  {t.common.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#D4DAE4] bg-white px-3.5 text-[12.5px] font-semibold text-[#343B48] transition-colors hover:border-[#1349C5] hover:text-[#1349C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                <span>{t.placeholders.resetSavedData}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <p className="mt-8 text-[12px] text-[#5B6472]">
        {t.placeholders.noLiveActions}
      </p>
    </section>
  );
}
