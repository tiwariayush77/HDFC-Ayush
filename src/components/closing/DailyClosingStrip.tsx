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
  type ClosingLanguage,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../../data/dailyClosing';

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

const STRIP_LABELS: Record<
  ClosingLanguage,
  {
    summaryCta: string;
    scheduleCta: string;
    whatsappCta: string;
  }
> = {
  en: {
    summaryCta: 'View closing summary',
    scheduleCta: 'Schedule & language',
    whatsappCta: 'Preview closing alert',
  },
  hi: {
    summaryCta: 'Closing summary dekhein',
    scheduleCta: 'Time aur language',
    whatsappCta: 'Closing alert preview',
  },
  ta: {
    summaryCta: 'முடிவு சுருக்கம்',
    scheduleCta: 'நேரம் மற்றும் மொழி',
    whatsappCta: 'அறிவிப்பு முன்னோட்டம்',
  },
};

/**
 * Compact Daily Merchant-Closing Strip embedded on BizView between Band 1 and Band 2.
 * Uses strictly isolated illustrative demo data and never modifies Dataset 1 figures.
 */
export function DailyClosingStrip({
  personaId,
  schedule,
  reviewedStaffIds,
  onSelectPersona,
  onOpenSummary,
  onOpenSchedule,
  onOpenWhatsAppPreview,
  confirmedContext,
  onOpenConnectedContext,
}: DailyClosingStripProps) {
  const persona = CLOSING_PERSONAS[personaId];
  const labels = STRIP_LABELS[schedule.language];

  const pendingStaffCount = persona.staffEntries
    ? persona.staffEntries.filter(
        (entry) => entry.initialNeedsCheck && !reviewedStaffIds[entry.id]
      ).length
    : 0;

  return (
    <section
      id="daily-closing-strip"
      data-tour="daily-closing-strip"
      aria-label="Daily merchant closing"
      className="rounded-[14px] border border-[#DCE5F5] bg-[#F6F8FD] p-4 space-y-3"
    >
      {/* Top row: title */}
      <div className="min-w-0">
        <p className="text-[14px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          Daily closing
        </p>
        <p className="text-[11.5px] text-[#5B6472]">
          Separate from 22 Dec daily sales total
        </p>
      </div>

      {/* Collection summary & mode split */}
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-[10px] border border-[#E2E9F7] bg-white px-3.5 py-3">
        <div>
          <p className="text-[11.5px] font-medium text-[#5B6472]">
            Today&apos;s closing collection · {persona.businessName}
          </p>
          <p className="mt-0.5 text-[20px] font-bold leading-none text-[#1A1F2C] tabular-nums">
            {persona.totalCollectedFormatted}
          </p>
          <p className="mt-1.5 text-[12px] text-[#343B48] tabular-nums">
            UPI {persona.upiFormatted} <span className="text-[#9BA4B5]">|</span> Card{' '}
            {persona.cardFormatted}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1 text-[12px] sm:items-end">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#B45309]">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
            <span>
              {persona.id === 'multi_staff_hardware'
                ? pendingStaffCount > 0
                  ? `${pendingStaffCount} counter check pending`
                  : 'All 4 counters reviewed'
                : persona.pendingAlert[schedule.language]}
            </span>
          </span>

          {persona.staffEntries && (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-[#5B6472]">
              <Users className="h-3.5 w-3.5" strokeWidth={1.9} />
              <span>{persona.staffEntries.length} staff counters</span>
            </span>
          )}

          {persona.supplierReminder && (
            <span className="text-[11.5px] text-[#5B6472] tabular-nums">
              Supplier bill due: {persona.supplierReminder.amountFormatted} (reminder)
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
            <span>{labels.summaryCta}</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={onOpenSchedule}
            className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[#C9D6EC] bg-white px-3 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
            <span>
              {labels.scheduleCta} · {formatTime12Hour(schedule.timeValue)}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            data-tour="connected-context-entry"
            onClick={onOpenConnectedContext}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#1349C5] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40 rounded-sm"
          >
            <Link2 className="h-3.5 w-3.5" strokeWidth={2} />
            <span>
              {confirmedContext
                ? `Supplier context · ${confirmedContext.amountFormatted}`
                : 'Connected business context'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWhatsAppPreview}
            className="inline-flex items-center gap-1 text-[12px] font-medium text-[#0B6B4F] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B4F]/40 rounded-sm"
          >
            <BellRing className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{labels.whatsappCta}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
