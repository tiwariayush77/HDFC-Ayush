import { BarChart3 } from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';
import { useLanguage } from '../../i18n/LanguageContext';

/**
 * Approved Ask Vyapar Activity Feed — strictly THREE cards using Dataset 1 only.
 * Localised across all 9 languages using existing base dictionary keys.
 */
export function AskVyaparActivityFeed() {
  const { t, ext } = useLanguage();

  return (
    <section aria-label={t.bizview.totalSales} className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-[18px] w-[18px] text-[#1A1F2C]" strokeWidth={2} />
          <h2 className="text-[15.5px] font-semibold text-[#1A1F2C]">
            {t.bizview.totalSales}
          </h2>
        </div>
        <span className="text-[12px] font-medium text-[#5B6472]">
          {BIZVIEW_BASELINE.dateFull}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Card 1: Today's Sales */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              {t.bizview.totalSales}
            </h3>
            <p className="mt-2 inline-flex items-center rounded-full bg-[#FBEAEA] px-2 py-0.5 text-[11px] font-semibold text-[#B83232] tabular-nums">
              ▼ {BIZVIEW_BASELINE.salesVariancePercentLabel}
            </p>
            <p className="mt-2 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.totalSalesShortFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {t.bizview.noOfTransactions}: {BIZVIEW_BASELINE.transactionCount}
          </p>
        </article>

        {/* Card 2: Yesterday's Sales */}
        <article className="flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              {t.dateSelector.previousAria}
            </h3>
            <p className="mt-3 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.yesterdaySalesFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {t.bizview.saleAmount}: {BIZVIEW_BASELINE.yesterdaySalesFormatted}
          </p>
        </article>

        {/* Card 3: Settlement */}
        <article className="col-span-2 flex flex-col justify-between rounded-[14px] border border-[#DCE3EE] bg-white p-3.5 sm:col-span-1">
          <div>
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              {t.bizview.settlement}
            </h3>
            <p className="mt-0.5 text-[12px] font-medium text-[#5B6472]">
              {ext.notices.screenLabels.bizview}
            </p>
            <p className="mt-1.5 text-[20px] font-bold leading-tight text-[#082468] tabular-nums">
              {BIZVIEW_BASELINE.settledAmountShortFormatted}
            </p>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-[#5B6472] tabular-nums">
            {t.bizview.deductions}: {BIZVIEW_BASELINE.deductionsPlainFormatted.replace('.00', '')} ·{' '}
            {BIZVIEW_BASELINE.pendingSettlementShortFormatted}
          </p>
        </article>
      </div>
    </section>
  );
}
