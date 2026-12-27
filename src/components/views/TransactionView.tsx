import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Info,
  MessageSquareText,
  ReceiptText,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import { TransactionStatusTracker } from '../transaction/TransactionStatusTracker';

interface TransactionViewProps {
  onOpenBizView: () => void;
  onOpenSupportDraft: () => void;
  onOpenResolver: () => void;
}

export function TransactionView({
  onOpenBizView,
  onOpenSupportDraft,
  onOpenResolver,
}: TransactionViewProps) {
  const { t, ext } = useLanguage();
  const [inspectOpen, setInspectOpen] = useState(false);
  const trackerRef = useRef<HTMLDivElement | null>(null);

  const handleInspect = () => {
    setInspectOpen(true);
    trackerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1A1F2C]">
          {t.transaction.heading}
        </h1>
        <p className="mt-1 text-[13px] text-[#5B6472]">
          {t.transaction.subtitle}
        </p>
      </div>

      {/* Dataset 1 Baseline Summary */}
      <button
        type="button"
        onClick={onOpenBizView}
        className="w-full rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4 text-left transition-colors duration-150 hover:bg-[#EDF0F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2E6EE] bg-white text-[#082468]">
              <ReceiptText className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#5B6472]">
                {t.transaction.baselinePrefix} · {BIZVIEW_BASELINE.dateFull}
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#1A1F2C] tabular-nums">
                {formatTemplate(t.transaction.baselineSummary, {
                  amount: BIZVIEW_BASELINE.totalSalesFormatted,
                  count: BIZVIEW_BASELINE.transactionCount,
                })}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#5B6472]" strokeWidth={2} />
        </div>
        <p className="mt-2.5 text-[12px] text-[#5B6472]">
          {t.transaction.baselineNote}
        </p>
      </button>

      {/* Dataset boundary divider */}
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[#E2E6EE]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B6472]">
          {t.transaction.divider}
        </span>
        <span className="h-px flex-1 bg-[#E2E6EE]" />
      </div>

      {/* Case A — Isolated Illustrative Scenario */}
      <section aria-label={ext.caseMeta.caseA.classification} className="space-y-4">
        <article
          data-tour="transaction-payment"
          className="rounded-[14px] border border-[#E2D2B6] bg-[#FFFBF2] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#8A4A06]">
              {ext.caseMeta.caseA.classification}
            </span>
            <span className="text-[12px] font-semibold text-[#B45309]">
              {ext.caseMeta.caseA.summaryStatus}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[12.5px] text-[#5B6472]">{t.transaction.amountInvolved}</p>
              <p className="mt-0.5 text-[28px] font-bold leading-none tracking-[-0.02em] text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.amountFormatted}
              </p>
            </div>
            <p className="text-[13px] font-semibold text-[#1A1F2C]">
              {CASE_A_TRANSACTION.mode} · {CASE_A_TRANSACTION.outlet}
            </p>
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#EFE3CC] pt-3.5 text-[13px] sm:grid-cols-2">
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">{t.transaction.referenceLabel}</dt>
              <dd className="font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.reference}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">{t.transaction.dateTimeLabel}</dt>
              <dd className="font-medium text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.date}, {CASE_A_TRANSACTION.time}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">{t.transaction.outletLabel}</dt>
              <dd className="font-medium text-[#1A1F2C]">
                {CASE_A_TRANSACTION.outlet}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">{t.transaction.paymentModeLabel}</dt>
              <dd className="font-medium text-[#1A1F2C]">
                {CASE_A_TRANSACTION.mode}
              </dd>
            </div>
          </dl>

          <p className="mt-3.5 border-t border-[#EFE3CC] pt-3 text-[12px] leading-relaxed text-[#5B6472]">
            {formatTemplate(t.transaction.separateNote, {
              amount: BIZVIEW_BASELINE.totalSalesFormatted,
            })}
          </p>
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
                {t.transaction.whatThisMeans}
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                {ext.caseMeta.caseA.merchantImplication}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[#E1E5ED] pt-3 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[#0B6B4F]">{t.transaction.recordedSoFar}</dt>
              <dd className="mt-0.5 text-[#5B6472]">
                {t.transaction.recordedDetail}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#B45309]">{t.transaction.stillPending}</dt>
              <dd className="mt-0.5 text-[#5B6472]">
                {t.transaction.pendingDetail}
              </dd>
            </div>
          </dl>
        </div>

        {/* Reusable Four-Step Tracker */}
        <div ref={trackerRef}>
          <TransactionStatusTracker
            steps={CASE_A_TRANSACTION.steps}
            highlighted={inspectOpen}
          />
        </div>

        {inspectOpen && (
          <div className="rounded-[14px] border border-[#D4E0F5] bg-[#F3F7FE] p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1349C5]" strokeWidth={1.9} />
              <div className="text-[13px] leading-relaxed text-[#343B48]">
                <p className="font-semibold text-[#1A1F2C]">
                  {formatTemplate(t.transaction.statusDetailsTitle, {
                    ref: CASE_A_TRANSACTION.reference,
                  })}
                </p>
                <p className="mt-1">{t.transaction.statusDetailsBody}</p>
              </div>
            </div>
          </div>
        )}

        {/* Contextual Actions */}
        <div className="space-y-2.5">
          <button
            type="button"
            data-tour="transaction-resolver-cta"
            onClick={onOpenResolver}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#082468] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0B3087] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-[17px] w-[17px]" strokeWidth={2} />
            <span>{t.transaction.askVyaparCta}</span>
          </button>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleInspect}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#1349C5] bg-white px-4 text-[13.5px] font-semibold text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <SearchCheck className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>{t.transaction.inspectCta}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSupportDraft}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
            >
              <MessageSquareText className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>{t.transaction.prepareSupportCta}</span>
            </button>
          </div>
        </div>

        <p className="text-center text-[11.5px] text-[#7B8494]">
          {t.transaction.footerNote}
        </p>
      </section>
    </div>
  );
}
