import { useState } from 'react';
import {
  BarChart2,
  ChevronRight,
  CornerUpRight,
  Landmark,
  MessageCircleQuestion,
  ShieldCheck,
} from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';

interface BizViewBandOneProps {
  suppressPromotions?: boolean;
  onOpenTransactions: () => void;
  onOpenSettlements: () => void;
  onActionNotice: (message: string) => void;
}

export function BizViewBandOne({
  suppressPromotions = false,
  onOpenTransactions,
  onOpenSettlements,
  onActionNotice,
}: BizViewBandOneProps) {
  const { t } = useLanguage();
  const [showCalculation, setShowCalculation] = useState(false);

  return (
    <section aria-label={t.bizview.bandOneAria} className="space-y-4">
      {/* Top Promotional Banner Carousel (Band 1 reference 01 — suppressed when safeguards block promos) */}
      {!suppressPromotions && (
        <div>
          <div
            className="relative overflow-hidden rounded-[14px] border border-[#CFE0F5] px-4 py-4 md:px-5 md:py-5"
            style={{
              background:
                'linear-gradient(108deg, #DCEAFB 0%, #BED6F4 48%, #4F82D4 100%)',
            }}
          >
            <div className="flex items-center justify-between gap-3 sm:gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-[14.5px] font-semibold leading-[1.35] text-[#1A1F2C] md:text-[15.5px]">
                  {t.bizview.bannerLine1}
                  <span className="block">
                    {t.bizview.bannerLine2}{' '}
                    <span className="ml-1 inline-flex items-center rounded-full bg-[#1349C5] px-2.5 py-0.5 align-middle text-[11.5px] font-semibold text-white">
                      @ ₹16/day.
                    </span>
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => onActionNotice(t.bizview.bannerNotice)}
                  className="mt-2.5 inline-block rounded-sm text-[13px] font-semibold text-[#1349C5] underline underline-offset-2 transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                >
                  {t.bizview.bannerCta}
                </button>
              </div>

              {/* Restrained typographic/icon fallback */}
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-white/25 backdrop-blur-[2px] md:h-20 md:w-20"
                aria-hidden="true"
              >
                <ShieldCheck className="h-9 w-9 text-white md:h-10 md:w-10" strokeWidth={1.75} />
              </div>
            </div>

            <p className="mt-1 text-right text-[10px] font-medium text-white/80">
              {t.bizview.tnc}
            </p>
          </div>

          <div
            className="mt-2.5 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="h-1.5 w-5 rounded-full bg-[#082468]" />
          </div>
        </div>
      )}

      {/* Total sales hero card (deep HDFC navy) & Settlement breakdown */}
      <div className="space-y-4" data-tour="bizview-overview">
        <button
          type="button"
          onClick={onOpenTransactions}
          className="w-full rounded-[14px] bg-[#082468] px-5 py-4 text-left text-white shadow-[0_2px_8px_rgba(8,36,104,0.16)] transition-colors duration-150 hover:bg-[#0A2C7C] active:bg-[#071D54] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5] focus-visible:ring-offset-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-[7px] border border-white/55">
                <BarChart2 className="h-3.5 w-3.5 text-white" strokeWidth={2} />
              </span>
              <span className="text-[15px] font-medium tracking-[-0.01em] text-white">
                {t.bizview.totalSales}
              </span>
            </div>
            <ChevronRight className="h-5 w-5 text-white/85" strokeWidth={2} />
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div>
              <p className="text-[12.5px] font-normal text-[#CFD9F0]">
                {t.bizview.noOfTransactions}
              </p>
              <p className="mt-1 text-[20px] font-bold leading-none tracking-[-0.01em] text-white tabular-nums sm:text-[24px]">
                {BIZVIEW_BASELINE.transactionCount}
              </p>
            </div>

            <div className="text-right">
              <p className="text-[12.5px] font-normal text-[#CFD9F0]">
                {t.bizview.saleAmount}
              </p>
              <p className="mt-1 text-[20px] font-bold leading-none tracking-[-0.01em] text-white tabular-nums sm:text-[24px]">
                {BIZVIEW_BASELINE.totalSalesFormatted}
              </p>
            </div>
          </div>
        </button>

        {/* Settlement breakdown card */}
        <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4">
          <button
            type="button"
            onClick={onOpenSettlements}
            className="flex w-full items-center justify-between gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <div className="flex items-center gap-2.5">
              <Landmark className="h-[22px] w-[22px] text-[#1349C5]" strokeWidth={1.75} />
              <span className="text-[16px] font-semibold text-[#1A1F2C]">
                {t.bizview.settlement}
              </span>
            </div>
            <ChevronRight className="h-5 w-5 text-[#343B48]" strokeWidth={2} />
          </button>

          <dl className="mt-4 space-y-2.5 text-[13.5px]">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#5B6472]">
                {t.bizview.salesLabel}{' '}
                <span className="text-[12px] text-[#7B8494]">
                  {t.bizview.includesTip}
                </span>
              </dt>
              <dd className="font-medium text-[#1A1F2C] tabular-nums">
                {BIZVIEW_BASELINE.totalSalesFormatted}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-[#5B6472]">{t.bizview.deductions}</dt>
              <dd className="font-medium text-[#C93B3B] tabular-nums">
                {BIZVIEW_BASELINE.deductionsFormatted}
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-3 border-t border-[#E1E5ED] pt-2.5">
              <dt className="text-[14px] font-semibold text-[#1A1F2C]">
                {t.bizview.settledAmount}
              </dt>
              <dd className="text-[14.5px] font-semibold text-[#1A1F2C] tabular-nums">
                {BIZVIEW_BASELINE.settledAmountFormatted}
              </dd>
            </div>
          </dl>

          {/* Explanatory link strip matching reference 01 */}
          <div className="mt-4 rounded-[10px] border border-[#E6EAF2] bg-white/80 px-3 py-2.5">
            <button
              type="button"
              onClick={() => setShowCalculation((prev) => !prev)}
              aria-expanded={showCalculation}
              className="flex w-full items-center gap-2 rounded-sm text-left text-[13px] font-medium text-[#1349C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <MessageCircleQuestion
                className="h-[18px] w-[18px] shrink-0 text-[#5B6472]"
                strokeWidth={1.75}
              />
              <span className="underline underline-offset-2">
                {t.bizview.howCalculated}
              </span>
            </button>

            {showCalculation && (
              <div className="mt-2.5 border-t border-[#EDF0F5] pt-2.5 text-[12.5px] leading-relaxed text-[#5B6472] tabular-nums">
                <p>
                  {formatTemplate(t.bizview.calcExplanation, {
                    sales: BIZVIEW_BASELINE.totalSalesFormatted,
                    deductions: BIZVIEW_BASELINE.deductionsPlainFormatted,
                    settled: BIZVIEW_BASELINE.settledAmountFormatted,
                    pending: BIZVIEW_BASELINE.pendingSettlementFormatted,
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pay Later dues summary row */}
      <div className="flex w-full items-center justify-between gap-3 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] px-4 py-3.5 text-left">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#D4DAE4] bg-white text-[#1349C5]">
            <CornerUpRight className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <span className="text-[14px] font-medium text-[#1A1F2C]">
            {t.bizview.payLaterDues}
          </span>
        </div>
        <span className="shrink-0 text-[14px] font-semibold text-[#1A1F2C] tabular-nums">
          ₹0.00
        </span>
      </div>
    </section>
  );
}
