import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  Link2,
  X,
} from 'lucide-react';
import type { ConfirmedSupplierContext } from '../../data/connectedContext';
import {
  CLOSING_PERSONAS,
  formatTime12Hour,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../../data/dailyClosing';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { CASE_B_SETTLEMENT } from '../../data/caseB';
import type { LocalSupportRequestRecord, SupportCaseId } from '../../utils/supportLifecycle';

interface NotificationsSheetProps {
  personaId: MerchantPersonaId;
  closingSchedule: ClosingScheduleState;
  caseAUnresolved: boolean;
  caseBUnresolved: boolean;
  savedRequests: LocalSupportRequestRecord[];
  confirmedConnectedContext: ConfirmedSupplierContext | null;
  onOpenTransaction: () => void;
  onOpenSettlements: () => void;
  onOpenClosingSummary: () => void;
  onOpenConnectedContext: () => void;
  onOpenSavedRequest: (caseId: SupportCaseId) => void;
  onClose: () => void;
}

/**
 * Functional merchant notifications sheet built strictly from current app state.
 * Uses merchant-facing language without internal case IDs or fake real-time timestamps.
 */
export function NotificationsSheet({
  personaId,
  closingSchedule,
  caseAUnresolved,
  caseBUnresolved,
  savedRequests,
  confirmedConnectedContext,
  onOpenTransaction,
  onOpenSettlements,
  onOpenClosingSummary,
  onOpenConnectedContext,
  onOpenSavedRequest,
  onClose,
}: NotificationsSheetProps) {
  const { t } = useLanguage();
  const persona = CLOSING_PERSONAS[personaId];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.notifications.title}
    >
      <button
        type="button"
        aria-label={t.notifications.closeAria}
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      <div className="relative z-10 mx-auto flex max-h-[82vh] w-full max-w-[430px] flex-col rounded-t-[24px] bg-white shadow-[0_-8px_32px_rgba(16,24,40,0.22)]">
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        <header className="flex items-start justify-between gap-3 border-b border-[#EDF0F5] px-5 pb-3 pt-2">
          <div>
            <h2 className="text-[16.5px] font-bold text-[#1A1F2C]">
              {t.notifications.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5B6472]">
              {t.notifications.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.notifications.closeAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 py-4 pb-safe">
          {/* Pending UPI payment */}
          <button
            type="button"
            onClick={onOpenTransaction}
            className={`flex w-full items-start gap-3 rounded-[14px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40 ${
              caseAUnresolved
                ? 'border-[#E2D2B6] bg-[#FFFBF2] hover:bg-[#FFF5E0]'
                : 'border-[#E6EAF2] bg-white hover:bg-[#F5F7FA]'
            }`}
          >
            {caseAUnresolved ? (
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                strokeWidth={1.9}
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B4F]"
                strokeWidth={1.9}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                {formatTemplate(t.notifications.pendingUpiTitle, {
                  amount: CASE_A_TRANSACTION.amountFormatted,
                })}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
                {formatTemplate(t.notifications.pendingUpiBody, {
                  ref: CASE_A_TRANSACTION.reference,
                  date: CASE_A_TRANSACTION.date,
                  time: CASE_A_TRANSACTION.time,
                })}
              </p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={2} />
          </button>

          {/* Settlement difference */}
          <button
            type="button"
            onClick={onOpenSettlements}
            className={`flex w-full items-start gap-3 rounded-[14px] border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40 ${
              caseBUnresolved
                ? 'border-[#C9D6EC] bg-[#F4F7FD] hover:bg-[#EAF0FB]'
                : 'border-[#E6EAF2] bg-white hover:bg-[#F5F7FA]'
            }`}
          >
            {caseBUnresolved ? (
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#1349C5]"
                strokeWidth={1.9}
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B4F]"
                strokeWidth={1.9}
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                {formatTemplate(t.notifications.settlementDiffTitle, {
                  amount: CASE_B_SETTLEMENT.unmatchedAmountFormatted,
                })}
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
                {formatTemplate(t.notifications.settlementDiffBody, {
                  ref: CASE_B_SETTLEMENT.reference,
                  date: CASE_B_SETTLEMENT.date,
                  credited: CASE_B_SETTLEMENT.bankCreditReceivedFormatted,
                  expected: CASE_B_SETTLEMENT.expectedNetSettlementFormatted,
                })}
              </p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={2} />
          </button>

          {/* Saved local support requests */}
          {savedRequests.map((req) => (
            <button
              key={req.caseId}
              type="button"
              onClick={() => onOpenSavedRequest(req.caseId)}
              className="flex w-full items-start gap-3 rounded-[14px] border border-[#E6EAF2] bg-white p-3.5 text-left transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" strokeWidth={1.9} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  {formatTemplate(t.notifications.savedRequestTitle, {
                    ref: req.reference,
                  })}
                </p>
                <p className="mt-0.5 text-[12px] text-[#5B6472]">
                  {req.issueType} — {t.notifications.savedRequestStatus}
                </p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={2} />
            </button>
          ))}

          {/* Connected supplier payable */}
          {confirmedConnectedContext && (
            <button
              type="button"
              onClick={onOpenConnectedContext}
              className="flex w-full items-start gap-3 rounded-[14px] border border-[#BCE0D2] bg-[#F2FAF6] p-3.5 text-left transition-colors hover:bg-[#E5F5ED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <Link2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B4F]" strokeWidth={1.9} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-[#1A1F2C] tabular-nums">
                  {formatTemplate(t.notifications.supplierPayableTitle, {
                    amount: confirmedConnectedContext.amountFormatted,
                  })}
                </p>
                <p className="mt-0.5 text-[12px] text-[#5B6472]">
                  {formatTemplate(t.notifications.supplierPayableDue, {
                    name: confirmedConnectedContext.supplierName,
                    dueDate: confirmedConnectedContext.dueDate,
                  })}
                </p>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#0B6B4F]" strokeWidth={2} />
            </button>
          )}

          {/* Daily closing summary */}
          <button
            type="button"
            onClick={onOpenClosingSummary}
            className="flex w-full items-start gap-3 rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-3.5 text-left transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <CalendarClock
              className="mt-0.5 h-5 w-5 shrink-0 text-[#1349C5]"
              strokeWidth={1.9}
            />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                {formatTemplate(t.notifications.dailyClosingTitle, {
                  amount: persona.totalCollectedFormatted,
                })}
              </p>
              <p className="mt-0.5 text-[12px] text-[#5B6472] tabular-nums">
                {formatTemplate(t.notifications.dailyClosingBody, {
                  time: formatTime12Hour(closingSchedule.timeValue),
                  lang: closingSchedule.language.toUpperCase(),
                })}
              </p>
            </div>
            <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={2} />
          </button>

          <div className="flex items-start gap-2 rounded-[10px] border border-[#EDF0F5] bg-white px-3 py-2.5 text-[11.5px] text-[#5B6472]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]" strokeWidth={1.9} />
            <p>{t.notifications.footerNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
