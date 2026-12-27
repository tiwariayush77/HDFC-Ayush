import { Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

interface AskVyaparFabProps {
  expanded: boolean;
  onClick: () => void;
}

/**
 * Right-edge docked Ask Vyapar entry matching original SmartHub screenshots:
 * - Expanded blue-to-rose gradient pill at top of BizView
 * - Collapsed sparkle-only edge icon on scroll or secondary views
 */
export function AskVyaparFab({ expanded, onClick }: AskVyaparFabProps) {
  const { t } = useLanguage();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[78px] z-30">
      <div className="mx-auto flex w-full max-w-[430px] justify-end">
        <button
          type="button"
          data-tour="ask-vyapar-fab"
          onClick={onClick}
          aria-label={t.askVyapar.fabLabel}
          aria-expanded={false}
          className={`pointer-events-auto ask-vyapar-gradient flex h-[44px] items-center rounded-l-full text-white shadow-[0_6px_16px_rgba(11,76,224,0.28)] transition-all duration-200 ease-out hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2 ${
            expanded ? 'gap-2 pl-4 pr-4' : 'w-[46px] justify-center pl-1'
          }`}
        >
          <Sparkles className="h-[19px] w-[19px] shrink-0" strokeWidth={1.9} />
          {expanded && (
            <span className="whitespace-nowrap text-[13.5px] font-semibold tracking-[-0.01em]">
              {t.askVyapar.fabLabel}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
