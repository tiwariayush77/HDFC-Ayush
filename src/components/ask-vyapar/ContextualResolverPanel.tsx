import {
  AlertTriangle,
  ArrowRight,
  Clock,
  MessageSquareText,
} from 'lucide-react';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { CASE_B_SETTLEMENT } from '../../data/caseB';

export type ResolverCaseId = 'case_a' | 'case_b';

interface ContextualResolverPanelProps {
  caseId: ResolverCaseId;
  hasExplainedInChat: boolean;
  draftConfirmed: boolean;
  onAskInChat: (prompt: string) => void;
  onPrepareSupportRequest: (caseId: ResolverCaseId) => void;
  onReturnToScreen: () => void;
}

const FLOW_STAGES = [
  'Understand',
  'Retrieve',
  'Explain',
  'Act',
  'Follow through',
] as const;

/**
 * Embedded 5-step contextual resolver inside Ask Vyapar Half-Sheet.
 * Shows actual current Case A / Case B status and calculations without internal B1/B2 testing controls.
 */
export function ContextualResolverPanel({
  caseId,
  hasExplainedInChat,
  draftConfirmed,
  onAskInChat,
  onPrepareSupportRequest,
  onReturnToScreen,
}: ContextualResolverPanelProps) {
  // Reflect actual scenario progression rather than hardcoding early stages as complete.
  const activeStageIndex = draftConfirmed ? 4 : hasExplainedInChat ? 3 : 2;

  return (
    <section
      data-tour="contextual-resolver"
      aria-label={
        caseId === 'case_a'
          ? 'Contextual payment resolver'
          : 'Contextual settlement resolver'
      }
      className="space-y-3 rounded-[14px] border border-[#D4E0F5] bg-[#F6F8FD] p-3.5"
    >
      {/* 5-step flow progress: Understand → Retrieve → Explain → Act → Follow through */}
      <div
        className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-[#E2E9F7] pb-2.5 text-[11px]"
        aria-label="Resolution steps"
      >
        {FLOW_STAGES.map((stage, idx) => {
          const isComplete = idx < activeStageIndex;
          const isCurrent = idx === activeStageIndex;
          return (
            <span key={stage} className="inline-flex items-center gap-1">
              <span
                className={
                  isCurrent
                    ? 'font-semibold text-[#1349C5]'
                    : isComplete
                      ? 'font-medium text-[#0B6B4F]'
                      : 'text-[#7B8494]'
                }
              >
                {stage}
              </span>
              {idx < FLOW_STAGES.length - 1 && (
                <ArrowRight className="h-3 w-3 text-[#B5C0D2]" strokeWidth={2} />
              )}
            </span>
          );
        })}
      </div>

      {caseId === 'case_a' ? (
        <>
          {/* Retrieved record summary */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[11.5px] font-medium text-[#5B6472]">
                Selected UPI payment
              </p>
              <p className="text-[14px] font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.reference} · {CASE_A_TRANSACTION.amountFormatted}
              </p>
              <p className="text-[11.5px] text-[#5B6472] tabular-nums">
                {CASE_A_TRANSACTION.outlet} · {CASE_A_TRANSACTION.date},{' '}
                {CASE_A_TRANSACTION.time}
              </p>
            </div>
            <span className="text-[11.5px] font-semibold text-[#B45309]">
              {CASE_A_TRANSACTION.summaryStatus}
            </span>
          </div>

          {/* 4-step payment journey */}
          <ol className="space-y-1.5 rounded-[10px] border border-[#E2E9F7] bg-white p-3 text-[12px]">
            {CASE_A_TRANSACTION.steps.map((step) => {
              const toneClass =
                step.state === 'confirmed_sample'
                  ? 'text-[#0B6B4F]'
                  : step.state === 'not_matched'
                    ? 'text-[#B45309]'
                    : step.state === 'pending'
                      ? 'text-[#8A4A06]'
                      : 'text-[#1349C5]';
              return (
                <li
                  key={step.stepNumber}
                  className="flex items-start justify-between gap-3"
                >
                  <span className="min-w-0 font-medium text-[#1A1F2C]">
                    {step.stepNumber}. {step.label}
                  </span>
                  <span className={`max-w-[46%] text-right text-[11.5px] font-semibold sm:text-[12px] ${toneClass}`}>
                    {step.status.replace(/\.$/, '')}
                  </span>
                </li>
              );
            })}
          </ol>

          {/* Plain merchant explanation */}
          <div className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#343B48]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              strokeWidth={1.9}
            />
            <p>
              The customer’s account shows a debit, but final acquirer confirmation
              has not matched and settlement to your account is not confirmed. Check
              this transaction status before requesting another payment.
            </p>
          </div>

          {/* Follow-through banner when support draft is saved locally */}
          {draftConfirmed && (
            <div className="flex items-start gap-2 rounded-[10px] border border-[#E2D2B6] bg-[#FFFBF2] p-2.5 text-[12px] leading-relaxed text-[#343B48]">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                strokeWidth={2}
              />
              <p>
                <strong className="font-semibold text-[#1A1F2C]">
                  Saved request · Not submitted
                </strong>{' '}
                — saved for your review. No support ticket has been submitted to HDFC Bank yet.
              </p>
            </div>
          )}

          {/* Actions — aligned label, prompt, and destination */}
          <div className="grid grid-cols-1 gap-2 pt-0.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onPrepareSupportRequest('case_a')}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#1349C5] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <MessageSquareText className="h-4 w-4" strokeWidth={1.9} />
              <span>
                {draftConfirmed ? 'Review saved request' : 'Prepare support request'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onAskInChat(`Explain the status of ${CASE_A_TRANSACTION.reference}`)
              }
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#C9D6EC] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              Understand payment status
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnToScreen}
            className="text-[12px] font-medium text-[#5B6472] underline underline-offset-2 hover:text-[#1A1F2C]"
          >
            Return to transaction
          </button>
        </>
      ) : (
        <>
          {/* Retrieved current settlement record (no internal B1/B2 tester switch) */}
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[11.5px] font-medium text-[#5B6472]">
                Selected settlement
              </p>
              <p className="text-[14px] font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_B_SETTLEMENT.reference} · {CASE_B_SETTLEMENT.date}
              </p>
            </div>
            <span className="text-[11.5px] font-semibold text-[#B45309] tabular-nums">
              {CASE_B_SETTLEMENT.summaryStatus}
            </span>
          </div>

          {/* Exact current figures & explicit calculation */}
          <div className="space-y-2 rounded-[10px] border border-[#E2E9F7] bg-white p-3 text-[12px] tabular-nums">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">Gross</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.grossEligibleSalesFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">Processing</dt>
                <dd className="font-medium text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.processingChargesFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">GST</dt>
                <dd className="font-medium text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.gstFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">Verified deductions</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.verifiedDeductionsFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">Expected net</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.expectedNetSettlementFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">Bank credit</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.bankCreditReceivedFormatted}
                </dd>
              </div>
            </dl>

            <div className="space-y-1 border-t border-[#EDF0F5] pt-2 text-[#343B48]">
              <p>₹16,800 − ₹118 = ₹16,682 expected net.</p>
              <p>₹16,800 − ₹16,560 = ₹240 gross-to-credit difference.</p>
              <p className="font-semibold text-[#B45309]">
                ₹240 − ₹118 = ₹122 still unmatched.
              </p>
            </div>
          </div>

          <p className="text-[12px] leading-relaxed text-[#343B48]">
            Only ₹118 in processing charges and GST is confirmed. The reason
            for the remaining ₹122 difference isn’t confirmed yet.
          </p>

          {draftConfirmed && (
            <div className="flex items-start gap-2 rounded-[10px] border border-[#E2D2B6] bg-[#FFFBF2] p-2.5 text-[12px] leading-relaxed text-[#343B48]">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                strokeWidth={2}
              />
              <p>
                <strong className="font-semibold text-[#1A1F2C]">
                  Saved request · Not submitted
                </strong>{' '}
                — saved for your review. No support ticket has been submitted to HDFC Bank yet.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 pt-0.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onPrepareSupportRequest('case_b')}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#1349C5] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <MessageSquareText className="h-4 w-4" strokeWidth={1.9} />
              <span>
                {draftConfirmed ? 'Review saved request' : 'Prepare support request'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onAskInChat('Explain the ₹122 mismatch')}
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#C9D6EC] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              Explain calculation
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnToScreen}
            className="text-[12px] font-medium text-[#5B6472] underline underline-offset-2 hover:text-[#1A1F2C]"
          >
            Return to settlement
          </button>
        </>
      )}
    </section>
  );
}
