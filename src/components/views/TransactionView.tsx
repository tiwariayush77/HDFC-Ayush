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
          Transaction details
        </h1>
        <p className="mt-1 text-[13px] text-[#5B6472]">
          Review your daily sales summary and individual payment status.
        </p>
      </div>

      {/* Dataset 1 Baseline Summary — strictly separated from Case A */}
      <button
        type="button"
        onClick={onOpenBizView}
        className="w-full rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4 text-left transition-colors duration-150 hover:bg-[#EDF0F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#082468] border border-[#E2E6EE]">
              <ReceiptText className="h-[18px] w-[18px]" strokeWidth={1.85} />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-[#5B6472]">
                BizView baseline · {BIZVIEW_BASELINE.dateFull}
              </p>
              <p className="mt-0.5 text-[15px] font-semibold text-[#1A1F2C] tabular-nums">
                {BIZVIEW_BASELINE.totalSalesFormatted} across{' '}
                {BIZVIEW_BASELINE.transactionCount} transactions
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#5B6472]" strokeWidth={2} />
        </div>
        <p className="mt-2.5 text-[12px] text-[#5B6472]">
          Summary total only. Individual payment rows for 22 December 2026 aren&apos;t shown here.
        </p>
      </button>

      {/* Dataset boundary divider */}
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-[#E2E6EE]" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5B6472]">
          Payment requiring attention
        </span>
        <span className="h-px flex-1 bg-[#E2E6EE]" />
      </div>

      {/* Case A — Isolated Illustrative Scenario */}
      <section aria-label={CASE_A_TRANSACTION.classification} className="space-y-4">
        <article
          data-tour="transaction-payment"
          className="rounded-[14px] border border-[#E2D2B6] bg-[#FFFBF2] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] font-semibold text-[#8A4A06]">
              {CASE_A_TRANSACTION.classification}
            </span>
            <span className="text-[12px] font-semibold text-[#B45309]">
              {CASE_A_TRANSACTION.summaryStatus}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[12.5px] text-[#5B6472]">Amount involved</p>
              <p className="mt-0.5 text-[28px] font-bold leading-none tracking-[-0.02em] text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.amountFormatted}
              </p>
            </div>
            <p className="text-[13px] font-semibold text-[#1A1F2C]">
              {CASE_A_TRANSACTION.mode} · {CASE_A_TRANSACTION.outlet}
            </p>
          </div>

          {/* Core locked metadata — unboxed hairline rows */}
          <dl className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#EFE3CC] pt-3.5 text-[13px] sm:grid-cols-2">
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">Transaction reference</dt>
              <dd className="font-semibold text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.reference}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">Date &amp; time</dt>
              <dd className="font-medium text-[#1A1F2C] tabular-nums">
                {CASE_A_TRANSACTION.date}, {CASE_A_TRANSACTION.time}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">Outlet</dt>
              <dd className="font-medium text-[#1A1F2C]">
                {CASE_A_TRANSACTION.outlet}
              </dd>
            </div>
            <div className="flex justify-between gap-2 sm:flex-col sm:gap-0.5">
              <dt className="text-[#5B6472]">Payment mode</dt>
              <dd className="font-medium text-[#1A1F2C]">
                {CASE_A_TRANSACTION.mode}
              </dd>
            </div>
          </dl>

          <p className="mt-3.5 border-t border-[#EFE3CC] pt-3 text-[12px] leading-relaxed text-[#5B6472]">
            Separate from the 22 December 2026 BizView sales total (
            {BIZVIEW_BASELINE.totalSalesFormatted}).
          </p>
        </article>

        {/* Merchant-friendly summary answering key questions */}
        <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-[19px] w-[19px] shrink-0 text-[#B45309]"
              strokeWidth={1.9}
            />
            <div>
              <h2 className="text-[14.5px] font-semibold text-[#1A1F2C]">
                What this means for you
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                {CASE_A_TRANSACTION.merchantImplication}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-3 border-t border-[#E1E5ED] pt-3 text-[13px] sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-[#0B6B4F]">Recorded so far</dt>
              <dd className="mt-0.5 text-[#5B6472]">
                Payment initiation and customer debit are recorded.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#B45309]">Still pending</dt>
              <dd className="mt-0.5 text-[#5B6472]">
                Final acquirer confirmation is not matched, so settlement credit remains pending confirmation.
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

        {/* Expanded distinction panel on Inspect */}
        {inspectOpen && (
          <div className="rounded-[14px] border border-[#D4E0F5] bg-[#F3F7FE] p-4">
            <div className="flex items-start gap-2.5">
              <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#1349C5]" strokeWidth={1.9} />
              <div className="text-[13px] leading-relaxed text-[#343B48]">
                <p className="font-semibold text-[#1A1F2C]">
                  Status details · {CASE_A_TRANSACTION.reference}
                </p>
                <p className="mt-1">
                  A recorded customer debit does not confirm settlement to your
                  account. Until final acquirer confirmation matches, avoid
                  treating this ₹150.00 UPI payment as settled. Live bank
                  verification updates aren&apos;t connected here.
                </p>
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
            <span>Understand payment status (Ask Vyapar)</span>
          </button>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleInspect}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#1349C5] bg-white px-4 text-[13.5px] font-semibold text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <SearchCheck className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>Inspect transaction status</span>
            </button>

            <button
              type="button"
              onClick={onOpenSupportDraft}
              className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
            >
              <MessageSquareText className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span>Prepare support request</span>
            </button>
          </div>
        </div>

        <p className="text-center text-[11.5px] text-[#7B8494]">
          Payment status updates only after bank confirmation — live bank status is not connected here.
        </p>
      </section>
    </div>
  );
}
