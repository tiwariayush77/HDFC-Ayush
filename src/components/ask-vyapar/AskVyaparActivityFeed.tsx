import { BarChart3, Sparkles } from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';

/**
 * Approved Ask Vyapar Activity Feed — strictly THREE cards using Dataset 1 only.
 * No Business Alerts card, no 4th card, no outlet breakdown, and no Case A/B leakage.
 */
export function AskVyaparActivityFeed() {
  return (
    <section aria-label="Activity Feed" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-[18px] w-[18px] text-[#1A1F2C]" strokeWidth={2} />
          <h2 className="text-[15.5px] font-semibold text-[#1A1F2C]">
            Activity Feed
          </h2>
        </div>
        <div className="flex items-center gap-1 text-[12.5px] font-medium text-[#343B48]">
          <Sparkles className="h-3.5 w-3.5 text-[#1349C5]" strokeWidth={2} />
          <span>Personalized</span>
        </div>
      </div>

      {/* Balanced 3-card grid: 2 + full-width on narrow mobile, 3-up on sm+ */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Card 1: Today's Sales */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              Today&apos;s Sales
            </h3>
            <p className="mt-2 inline-flex items-center rounded-full bg-[#FBEAEA] px-2 py-0.5 text-[11px] font-semibold text-[#B83232] tabular-nums">
              ▼ {BIZVIEW_BASELINE.salesVariancePercentLabel}
            </p>
            <p className="mt-2 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.totalSalesShortFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {BIZVIEW_BASELINE.totalSalesShortFormatted} across{' '}
            {BIZVIEW_BASELINE.transactionCount} transactions today.
          </p>
        </article>

        {/* Card 2: Yesterday's Sales */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              Yesterday&apos;s Sales
            </h3>
            <p className="mt-3 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.yesterdaySalesFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {BIZVIEW_BASELINE.yesterdaySalesFormatted} total sales for yesterday.
          </p>
        </article>

        {/* Card 3: Settlement */}
        <article className="col-span-2 flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5 sm:col-span-1">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              Settlement
            </h3>
            <p className="mt-0.5 text-[12px] font-medium text-[#5B6472]">Today</p>
            <p className="mt-1.5 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.settledAmountShortFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {BIZVIEW_BASELINE.deductionsPlainFormatted.replace('.00', '')} deductions ·{' '}
            {BIZVIEW_BASELINE.pendingSettlementShortFormatted} pending settlement
          </p>
        </article>
      </div>
    </section>
  );
}
