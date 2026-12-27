import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { MERCHANT_IDENTITY } from '../../types/shell';

interface DateSelectorProps {
  dateLabel?: string;
  canGoNext?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
}

export function DateSelector({
  dateLabel = MERCHANT_IDENTITY.activeDateLabel,
  canGoNext = false,
  onPrevious,
  onNext,
}: DateSelectorProps) {
  const { t } = useLanguage();

  return (
    <div
      data-tour-safe-top="true"
      className="sticky top-[60px] z-20 mx-auto w-full max-w-[430px] border-b border-[#F2F4F8] bg-white/95 backdrop-blur-sm sm:shadow-[0_0_0_1px_#DCE2EC]"
    >
      <div className="flex w-full items-center justify-center px-4 py-2.5">
        <div
          className="inline-flex h-10 max-w-full items-center gap-1 rounded-full border border-[#DDE2EC] bg-white px-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
          role="group"
          aria-label={t.dateSelector.groupAria}
        >
          <button
            type="button"
            onClick={onPrevious}
            aria-label={t.dateSelector.previousAria}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] active:bg-[#E7EBF2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <ChevronLeft className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>

          <div className="flex min-w-0 items-center gap-2 px-1.5">
            <CalendarDays
              className="h-[18px] w-[18px] shrink-0 text-[#1349C5]"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap text-[13.5px] font-medium text-[#1A1F2C] tabular-nums">
              {dateLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={canGoNext ? onNext : undefined}
            disabled={!canGoNext}
            aria-label={t.dateSelector.nextAria}
            aria-disabled={!canGoNext}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] active:bg-[#E7EBF2] disabled:text-[#CFD5DF] disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <ChevronRight className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
