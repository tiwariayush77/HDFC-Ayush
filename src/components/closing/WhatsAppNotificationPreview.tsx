import { ArrowUpRight, Info, MessageSquare, X } from 'lucide-react';
import {
  CLOSING_PERSONAS,
  formatTime12Hour,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../../data/dailyClosing';

interface WhatsAppNotificationPreviewProps {
  personaId: MerchantPersonaId;
  schedule: ClosingScheduleState;
  onOpenClosingSummary: () => void;
  onClose: () => void;
}

/**
 * Simulated external WhatsApp closing notification preview.
 * Clearly identified as a prototype simulation — no WhatsApp Business API,
 * verified sender badge, or actual message delivery claim.
 */
export function WhatsAppNotificationPreview({
  personaId,
  schedule,
  onOpenClosingSummary,
  onClose,
}: WhatsAppNotificationPreviewProps) {
  const persona = CLOSING_PERSONAS[personaId];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="WhatsApp closing notification preview"
    >
      <button
        type="button"
        aria-label="Close notification preview"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 transition-opacity duration-200"
      />

      <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-[20px] border border-[#DCE3EE] bg-[#EFEAE2] shadow-[0_16px_48px_rgba(16,24,40,0.28)]">
        {/* Explicit prototype banner */}
        <div className="flex items-center justify-between gap-2 bg-[#1A1F2C] px-4 py-2 text-[11.5px] font-medium text-white">
          <span className="truncate">
            Message preview · Not sent via WhatsApp
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Simulated message header (no verified sender checkmark badge) */}
        <div className="flex items-center gap-3 border-b border-[#0A4E44]/15 bg-[#075E54] px-4 py-3 text-white">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"
            aria-hidden="true"
          >
            <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[14px] font-semibold">
              HDFC SmartHub Vyapar
            </p>
            <p className="truncate text-[11px] text-white/80">
              Preview only · Not sent by bank
            </p>
          </div>
        </div>

        {/* Message bubble */}
        <div className="space-y-3 p-4">
          <div className="rounded-[12px] rounded-tl-[4px] bg-white p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.08)]">
            <p className="text-[13.5px] leading-relaxed text-[#1A1F2C]">
              {persona.closingMessage[schedule.language]}
            </p>
            {persona.supplierReminder && (
              <p className="mt-2 border-t border-[#EDF0F5] pt-2 text-[12px] text-[#5B6472] tabular-nums">
                Optional reminder: Supplier bill due {persona.supplierReminder.amountFormatted}.
              </p>
            )}
            <p className="mt-2 text-right text-[10.5px] text-[#7B8494] tabular-nums">
              Scheduled preview · {formatTime12Hour(schedule.timeValue)}
            </p>

            <button
              type="button"
              onClick={onOpenClosingSummary}
              className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#075E54]/25 bg-[#F2FAF7] px-3 text-[12.5px] font-semibold text-[#075E54] transition-colors hover:bg-[#E4F4EE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075E54]/40"
            >
              <span>Open closing summary in SmartHub Vyapar</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} />
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-[10px] bg-white/80 p-2.5 text-[11.5px] leading-relaxed text-[#5B6472]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1349C5]" strokeWidth={2} />
            <p>
              This is a preview of how the closing reminder looks. WhatsApp
              delivery is not connected yet.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
