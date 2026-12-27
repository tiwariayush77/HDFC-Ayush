import {
  AlertCircle,
  BellRing,
  CalendarClock,
  ChevronRight,
  Link2,
  Users,
} from 'lucide-react';
import type { ConfirmedSupplierContext } from '../../data/connectedContext';
import {
  CLOSING_PERSONAS,
  formatTime12Hour,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../../data/dailyClosing';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';

interface DailyClosingStripProps {
  personaId: MerchantPersonaId;
  schedule: ClosingScheduleState;
  reviewedStaffIds: Record<string, boolean>;
  onSelectPersona: (personaId: MerchantPersonaId) => void;
  onOpenSummary: () => void;
  onOpenSchedule: () => void;
  onOpenWhatsAppPreview: () => void;
  confirmedContext: ConfirmedSupplierContext | null;
  onOpenConnectedContext: () => void;
}

/**
 * Compact Daily Merchant-Closing Strip embedded on BizView between Band 1 and Band 2.
 * Uses strictly isolated illustrative demo data and never modifies Dataset 1 figures.
 */
export function DailyClosingStrip({
  personaId,
  schedule,
  reviewedStaffIds,
  onSelectPersona: _onSelectPersona,
  onOpenSummary,
  onOpenSchedule,
  onOpenWhatsAppPreview,
  confirmedContext,
  onOpenConnectedContext,
}: DailyClosingStripProps) {
  const { t } = useLanguage();
  const persona = CLOSING_PERSONAS[personaId];

  const pendingStaffCount = persona.staffEntries
    ? persona.staffEntries.filter(
        (entry) => entry.initialNeedsCheck && !reviewedStaffIds[entry.id]
      ).length
    : 0;

  return (
    <section
      id="daily-closing-strip"
      data-tour="daily-closing-strip"
      aria-label={t.closing.sectionAria}
      className="rounded-[14px] border border-[#DCE5F5] bg-[#F6F8FD] p-4 space-y-3"
    >
      {/* Top row: title */}
      <div className="min-w-0">
        <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          {t.closing.title}
        </p>
        <p className="text-[11.5px] text-[#5B6472]">
          {t.closing.separateFromBaseline}
        </p>
      </div>

      {/* Collection summary & mode split */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[10px] border border-[#E2E9F7] bg-white px-3.5 py-3">
        <div>
          <p className="text-[11.5px] font-medium text-[#5B6472]">
            {t.closing.todayCollection} · {persona.businessName}
          </p>
          <p className="mt-0.5 text-[20px] font-bold leading-none text-[#1A1F2C] tabular-nums">
            {persona.totalCollectedFormatted}
          </p>
          <p className="mt-1.5 text-[12px] text-[#343B48] tabular-nums">
            {t.closing.upiLabel} {persona.upiFormatted}{' '}
            <span className="text-[#9BA4B5]">|</span> {t.closing.cardLabel}{' '}
            {persona.cardFormatted}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 text-[12px] sm:items-end">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>
              {persona.id === 'multi_staff_hardware'
                ? pendingStaffCount > 0
                  ? formatTemplate(t.closing.counterCheckPending, {
                      count: pendingStaffCount,
                    })
                  : t.closing.allCountersReviewed
                : persona.pendingAlert[schedule.language]}
            </span>
          </span>

          {persona.staffEntries && (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-[#5B6472]">
              <Users className="h-3.5 w-3.5" strokeWidth={1.9} />
              <span>
                {formatTemplate(t.closing.staffCounters, {
                  count: persona.staffEntries.length,
                })}
              </span>
            </span>
          )}

          {persona.supplierReminder && (
            <span className="text-[11.5px] text-[#5B6472] tabular-nums">
              {formatTemplate(t.closing.supplierDueReminder, {
                amount: persona.supplierReminder.amountFormatted,
              })}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSummary}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#1349C5] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <span>{t.closing.viewSummaryCta}</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#C9D6EC] bg-white px-3 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
            <span>
              {t.closing.scheduleCta} · {formatTime12Hour(schedule.timeValue)}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            data-tour="connected-context-entry"
            onClick={onOpenConnectedContext}
            className="inline-flex items-center gap-1 rounded-sm text-[12px] font-medium text-[#1349C5] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
            <span>
              {confirmedContext
                ? formatTemplate(t.closing.supplierContextAmount, {
                    amount: confirmedContext.amountFormatted,
                  })
                : t.closing.connectedContext}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWhatsAppPreview}
            className="inline-flex items-center gap-1 rounded-sm text-[12px] font-medium text-[#0B6B4F] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B4F]/40"
          >
            <BellRing className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{t.closing.previewAlertCta}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
