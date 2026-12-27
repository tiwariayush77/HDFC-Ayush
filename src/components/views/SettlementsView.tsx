import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Info,
  Landmark,
  MessageSquareText,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';
import { CASE_B_SETTLEMENT } from '../../data/caseB';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import { SettlementReconciliation } from '../settlements/SettlementReconciliation';

interface SettlementsViewProps {
  tourInspectOpen?: boolean;
  onOpenBizView: () => void;
  onOpenSupportDraft: () => void;
  onOpenResolver: () => void;
}

export function SettlementsView({
  tourInspectOpen = false,
  onOpenBizView,
  onOpenSupportDraft,
  onOpenResolver,
}: SettlementsViewProps) {
  const { t, ext } = useLanguage();
  const [inspectOpen, setInspectOpen] = useState(false);
  const showDiscrepancy = inspectOpen || tourInspectOpen;
  const reconciliationRef = useRef<HTMLDivElement | null>(null);

  const handleInspect = () => {
    setInspectOpen(true);
    reconciliationRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    });
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1A1F2C]">
          {t.settlements.heading}
        </h1>
        <p className="mt-1 text-[13px] text-[#5B6472]">
          {t.settlements.subtitle}
        </p>
      </div>

      {/* Dataset 1 Baseline Settlement */}
      <button
        type="button"
        onClick={onOpenBizView}
        className="w-full rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4 text-left transition-colors duration-150 hover:bg-[#EDF0F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E6EE] bg-white text-[#1349C5]">
              <Landmark className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#5B6472]">
                {t.settlements.baselinePrefix} · {BIZVIEW_BASELINE.dateFull}
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#1A1F2C] tabular-nums">
                {formatTemplate(t.settlements.baselineSummary, {
                  settled: BIZVIEW_BASELINE.settledAmountFormatted,
                  deductions: BIZVIEW_BASELINE.deductionsPlainFormatted,
                })}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#5B6472]" strokeWidth={2} />
        </div>
        <p className="mt-2.5 text-[12px] text-[#5B6472]">
          {formatTemplate(t.settlements.pendingSettlementLine, {
            amount: BIZVIEW_BASELINE.pendingSettlementFormatted,
          })}
        </p>
      </button>

      {/* Dataset boundary divider */}
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[#E2E6EE]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B6472]">
          {t.settlements.divider}
        </span>
        <span className="h-px flex-1 bg-[#E2E6EE]" />
      </div>

      {/* Case B — Isolated Illustrative Scenario */}
      <section aria-label={ext.caseMeta.caseB.classification} className="space-y-4">
        <article
          data-tour="settlement-summary"
          className="rounded-[14px] bg-[#082468] p-4 text-white shadow-[0_2px_8px_rgba(8,36,104,0.16)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#DCE6FA]">
              {ext.caseMeta.caseB.classification}
            </span>
            <span className="text-[12px] font-semibold text-[#FBD38D]">
              {ext.caseMeta.caseB.summaryStatus}
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-[12px] text-[#CFD9F0]">{t.settlements.grossEligibleSales}</p>
              <p className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {CASE_B_SETTLEMENT.grossEligibleSalesFormatted}
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[#CFD9F0]">{t.settlements.bankCreditReceived}</p>
              <p className="mt-0.5 text-[22px] font-bold leading-tight tabular-nums">
                {CASE_B_SETTLEMENT.bankCreditReceivedFormatted}
              </p>
            </div>
            <div className="col-span-2 border-t border-white/15 pt-3 sm:col-span-1 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <p className="text-[12px] text-[#FBD38D]">{t.settlements.unmatchedAmount}</p>
              <p className="mt-0.5 text-[22px] font-bold leading-tight text-[#FBD38D] tabular-nums">
                {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
              </p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2.5 border-t border-white/15 pt-3 text-[12.5px]">
            <div>
              <dt className="text-[#CFD9F0]">{t.settlements.referenceLabel}</dt>
              <dd className="mt-0.5 font-semibold text-white tabular-nums">
                {CASE_B_SETTLEMENT.reference}
              </dd>
            </div>
            <div className="text-right sm:text-left">
              <dt className="text-[#CFD9F0]">{t.settlements.dateLabel}</dt>
              <dd className="mt-0.5 font-medium text-white tabular-nums">
                {CASE_B_SETTLEMENT.date}
              </dd>
            </div>
          </dl>
        </article>

        {/* Merchant-friendly summary */}
        <div className="space-y-3 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-[19px] w-[19px] shrink-0 text-[#B45309]"
              strokeWidth={1.9}
            />
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#1A1F2C]">
                {formatTemplate(t.settlements.whatHappenedTitle, {
                  ref: CASE_B_SETTLEMENT.reference,
                })}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#343B48] tabular-nums">
                {CASE_B_SETTLEMENT.bankCreditReceivedFormatted} /{' '}
                {CASE_B_SETTLEMENT.grossEligibleSalesFormatted} (−
                {CASE_B_SETTLEMENT.grossToCreditDifferenceFormatted}) ·{' '}
                {CASE_B_SETTLEMENT.verifiedDeductionsFormatted} ·{' '}
                <span className="font-semibold text-[#B45309]">
                  {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
                </span>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[#E1E5ED] pt-3 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[#0B6B4F]">
                {t.settlements.confirmedDeductions}
              </dt>
              <dd className="mt-0.5 text-[#5B6472] tabular-nums">
                {CASE_B_SETTLEMENT.processingChargesFormatted} +{' '}
                {CASE_B_SETTLEMENT.gstFormatted} ={' '}
                {CASE_B_SETTLEMENT.verifiedDeductionsFormatted}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#B45309]">
                {t.settlements.unmatchedGap}
              </dt>
              <dd className="mt-0.5 text-[#5B6472] tabular-nums">
                {CASE_B_SETTLEMENT.expectedNetSettlementFormatted} −{' '}
                {CASE_B_SETTLEMENT.bankCreditReceivedFormatted} ={' '}
                {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
              </dd>
            </div>
          </dl>

          <p className="border-t border-[#E1E5ED] pt-2.5 text-[12px] text-[#5B6472]">
            {formatTemplate(t.settlements.separateNote, {
              amount: BIZVIEW_BASELINE.settledAmountFormatted,
            })}
          </p>
        </div>

        {/* Reusable Reconciliation Breakdown */}
        <div ref={reconciliationRef}>
          <SettlementReconciliation highlighted={showDiscrepancy} />
        </div>

        <div data-tour="settlement-discrepancy-focus" className="space-y-2.5">
          {showDiscrepancy && (
            <div className="rounded-[14px] border border-[#D4E0F5] bg-[#F3F7FE] p-4">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1349C5]" strokeWidth={1.9} />
                <div className="text-[13px] leading-relaxed text-[#343B48] tabular-nums">
                  <p className="font-semibold text-[#1A1F2C]">
                    {formatTemplate(t.settlements.discrepancyInspection, {
                      ref: CASE_B_SETTLEMENT.reference,
                    })}
                  </p>
                  <p className="mt-1">
                    {CASE_B_SETTLEMENT.expectedNetSettlementFormatted} −{' '}
                    {CASE_B_SETTLEMENT.bankCreditReceivedFormatted} ={' '}
                    {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onOpenResolver}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#082468] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0B3087] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-[17px] w-[17px]" strokeWidth={2} />
            <span>{t.settlements.askVyaparCta}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleInspect}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#1349C5] bg-white px-4 text-[13.5px] font-semibold text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <SearchCheck className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>{t.settlements.inspectCta}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSupportDraft}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
            >
              <MessageSquareText className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>{t.settlements.prepareSupportCta}</span>
            </button>
          </div>
        </div>

        <p className="text-center text-[11.5px] text-[#7B8494]">
          {t.settlements.footerNote}
        </p>
      </section>
    </div>
  );
}
