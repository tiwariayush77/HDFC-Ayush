import {
  AlertTriangle,
  Clock,
  MessageSquareText,
} from 'lucide-react';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { CASE_B_SETTLEMENT } from '../../data/caseB';
import { useLanguage } from '../../i18n/LanguageContext';

export type ResolverCaseId = 'case_a' | 'case_b';

interface ContextualResolverPanelProps {
  caseId: ResolverCaseId;
  hasExplainedInChat: boolean;
  draftConfirmed: boolean;
  onAskInChat: (prompt: string) => void;
  onPrepareSupportRequest: (caseId: ResolverCaseId) => void;
  onReturnToScreen: () => void;
}

/**
 * Embedded contextual resolver inside Ask Vyapar Half-Sheet, localised across all 9 languages.
 */
export function ContextualResolverPanel({
  caseId,
  draftConfirmed,
  onAskInChat,
  onPrepareSupportRequest,
  onReturnToScreen,
}: ContextualResolverPanelProps) {
  const { ext } = useLanguage();
  const s = ext.caseMeta.caseA.steps;
  const localizedSteps = [
    { label: s.initiatedLabel, status: ext.tracker.recorded, state: 'recorded' as const },
    { label: s.debitedLabel, status: ext.tracker.recorded, state: 'confirmed_sample' as const },
    { label: s.acquirerLabel, status: ext.tracker.notMatched, state: 'not_matched' as const },
    { label: s.settlementLabel, status: ext.tracker.pendingConfirmation, state: 'pending' as const },
  ];

  return (
    <section
      data-tour="contextual-resolver"
      aria-label={ext.resolver.heading}
      className="space-y-3 rounded-[14px] border border-[#D4E0F5] bg-[#F6F8FD] p-3.5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#E2E9F7] pb-2">
        <span className="text-[11.5px] font-semibold text-[#1349C5]">
          {caseId === 'case_a' ? ext.resolver.caseABadge : ext.resolver.caseBBadge}
        </span>
        <span className="text-[11px] font-medium text-[#5B6472]">
          {ext.resolver.heading}
        </span>
      </div>

      {caseId === 'case_a' ? (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[14px] font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.reference} · {CASE_A_TRANSACTION.amountFormatted}
              </p>
              <p className="text-[11.5px] text-[#5B6472] tabular-nums">
                {CASE_A_TRANSACTION.outlet} · {CASE_A_TRANSACTION.date},{' '}
                {CASE_A_TRANSACTION.time}
              </p>
            </div>
            <span className="text-[11.5px] font-semibold text-[#B45309]">
              {ext.caseMeta.caseA.summaryStatus}
            </span>
          </div>

          <ol className="space-y-1.5 rounded-[10px] border border-[#E2E9F7] bg-white p-3 text-[12px]">
            {localizedSteps.map((step, idx) => {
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
                  key={step.label}
                  className="flex items-start justify-between gap-3"
                >
                  <span className="min-w-0 font-medium text-[#1A1F2C]">
                    {idx + 1}. {step.label}
                  </span>
                  <span className={`max-w-[46%] text-right text-[11.5px] font-semibold sm:text-[12px] ${toneClass}`}>
                    {step.status}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#343B48]">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
              strokeWidth={1.9}
            />
            <p>{ext.caseMeta.caseA.merchantImplication}</p>
          </div>

          {draftConfirmed && (
            <div className="flex items-start gap-2 rounded-[10px] border border-[#E2D2B6] bg-[#FFFBF2] p-2.5 text-[12px] leading-relaxed text-[#343B48]">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                strokeWidth={2}
              />
              <p className="font-medium text-[#1A1F2C]">
                {ext.tracker.supportSavedNotice}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-2 pt-0.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onPrepareSupportRequest('case_a')}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#1349C5] px-3.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <MessageSquareText className="h-4 w-4" strokeWidth={1.9} />
              <span>
                {draftConfirmed
                  ? ext.resolver.viewSavedRequest
                  : ext.resolver.prepareSupport}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onAskInChat(CASE_A_TRANSACTION.reference)
              }
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#C9D6EC] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              {ext.resolver.inspectRecord}
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnToScreen}
            className="text-[12px] font-medium text-[#5B6472] underline underline-offset-2 hover:text-[#1A1F2C]"
          >
            {ext.askEngine.actions.returnToTransaction}
          </button>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[14px] font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_B_SETTLEMENT.reference} · {CASE_B_SETTLEMENT.date}
              </p>
            </div>
            <span className="text-[11.5px] font-semibold text-[#B45309] tabular-nums">
              {ext.caseMeta.caseB.summaryStatus}
            </span>
          </div>

          <div className="space-y-2 rounded-[10px] border border-[#E2E9F7] bg-white p-3 text-[12px] tabular-nums">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.grossSales}</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.grossEligibleSalesFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.verifiedProcessing}</dt>
                <dd className="font-medium text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.processingChargesFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.verifiedGst}</dt>
                <dd className="font-medium text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.gstFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.expectedNet}</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.expectedNetSettlementFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.bankCredit}</dt>
                <dd className="font-semibold text-[#1A1F2C]">
                  {CASE_B_SETTLEMENT.bankCreditReceivedFormatted}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5B6472]">{ext.reconciliation.unmatchedGap}</dt>
                <dd className="font-semibold text-[#B45309]">
                  {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
                </dd>
              </div>
            </dl>

            <div className="space-y-1 border-t border-[#EDF0F5] pt-2 text-[#343B48]">
              <p>{ext.reconciliation.line1}</p>
              <p>{ext.reconciliation.line2}</p>
              <p className="font-semibold text-[#B45309]">
                {ext.reconciliation.line3}
              </p>
            </div>
          </div>

          <p className="text-[12px] leading-relaxed text-[#343B48]">
            {ext.reconciliation.disclaimer}
          </p>

          {draftConfirmed && (
            <div className="flex items-start gap-2 rounded-[10px] border border-[#E2D2B6] bg-[#FFFBF2] p-2.5 text-[12px] leading-relaxed text-[#343B48]">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]"
                strokeWidth={2}
              />
              <p className="font-medium text-[#1A1F2C]">
                {ext.tracker.supportSavedNotice}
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
                {draftConfirmed
                  ? ext.resolver.viewSavedRequest
                  : ext.resolver.prepareSupport}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onAskInChat('Explain the ₹122 mismatch')}
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#C9D6EC] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              {ext.resolver.inspectRecord}
            </button>
          </div>

          <button
            type="button"
            onClick={onReturnToScreen}
            className="text-[12px] font-medium text-[#5B6472] underline underline-offset-2 hover:text-[#1A1F2C]"
          >
            {ext.askEngine.actions.returnToSettlement}
          </button>
        </>
      )}
    </section>
  );
}
