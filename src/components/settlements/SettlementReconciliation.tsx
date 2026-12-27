import { CASE_B_SETTLEMENT } from '../../data/caseB';
import { useLanguage } from '../../i18n/LanguageContext';

interface SettlementReconciliationProps {
  highlighted?: boolean;
}

/**
 * Reusable settlement reconciliation breakdown, localised across all 9 languages.
 * Preserves exact Case B math: ₹16,800 − ₹118 = ₹16,682; ₹16,800 − ₹16,560 = ₹240; ₹240 − ₹118 = ₹122.
 */
export function SettlementReconciliation({
  highlighted = false,
}: SettlementReconciliationProps) {
  const { ext } = useLanguage();
  const r = ext.reconciliation;

  return (
    <div
      className={`space-y-4 rounded-[14px] border bg-white p-4 transition-colors duration-200 ${
        highlighted
          ? 'border-[#1349C5] ring-2 ring-[#1349C5]/15'
          : 'border-[#E6EAF2]'
      }`}
    >
      <div>
        <h3 className="text-[15.5px] font-semibold text-[#1A1F2C]">
          {r.heading}
        </h3>
        <p className="mt-1 text-[12.5px] text-[#5B6472]">
          {r.subtitle}
        </p>
      </div>

      {/* Step 1: Expected Net Calculation */}
      <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F6F8FB] p-3.5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#5B6472]">
          1. {r.expectedNet}
        </p>

        <dl className="mt-3 space-y-2 text-[13.5px]">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#343B48]">{r.grossSales}</dt>
            <dd className="font-semibold text-[#1A1F2C] tabular-nums">
              {CASE_B_SETTLEMENT.grossEligibleSalesFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− {r.verifiedProcessing}</dt>
            <dd className="font-medium text-[#C93B3B] tabular-nums">
              −{CASE_B_SETTLEMENT.processingChargesFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− {r.verifiedGst}</dt>
            <dd className="font-medium text-[#C93B3B] tabular-nums">
              −{CASE_B_SETTLEMENT.gstFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[#D4DAE4] pt-2.5 text-[14px]">
            <dt className="font-semibold text-[#1A1F2C]">
              = {r.expectedNet}
            </dt>
            <dd className="font-bold text-[#082468] tabular-nums">
              {CASE_B_SETTLEMENT.expectedNetSettlementFormatted}
            </dd>
          </div>
        </dl>
      </div>

      {/* Step 2: Compare Expected Net vs Bank Credit */}
      <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F6F8FB] p-3.5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#5B6472]">
          2. {r.bankCredit}
        </p>

        <dl className="mt-3 space-y-2 text-[13.5px]">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#343B48]">{r.expectedNet}</dt>
            <dd className="font-semibold text-[#1A1F2C] tabular-nums">
              {CASE_B_SETTLEMENT.expectedNetSettlementFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− {r.bankCredit}</dt>
            <dd className="font-medium text-[#1A1F2C] tabular-nums">
              −{CASE_B_SETTLEMENT.bankCreditReceivedFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[#D4DAE4] pt-2.5 text-[14px]">
            <dt className="font-semibold text-[#B45309]">= {r.unmatchedGap}</dt>
            <dd className="text-[15.5px] font-bold text-[#B45309] tabular-nums">
              {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
            </dd>
          </div>
        </dl>
      </div>

      {/* Step 3: Clear distinction between ₹240 and ₹122 */}
      <div className="rounded-[12px] border border-[#E2D2B6] bg-[#FFFBF2] p-3.5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#8A4A06]">
          3. {r.formulaHeading}
        </p>

        <div className="mt-2 space-y-1 text-[13px] leading-relaxed text-[#343B48] tabular-nums">
          <p>{r.line1}</p>
          <p>{r.line2}</p>
          <p className="font-semibold text-[#B45309]">{r.line3}</p>
        </div>

        {/* Visual split bar showing ₹240 = ₹118 explained + ₹122 unmatched */}
        <div className="mt-3.5">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EFE3CC]"
            role="img"
            aria-label={r.line3}
          >
            <span
              className="h-full bg-[#0B6B4F]"
              style={{ width: `${(CASE_B_SETTLEMENT.verifiedDeductions / CASE_B_SETTLEMENT.grossToCreditDifference) * 100}%` }}
            />
            <span
              className="h-full bg-[#B45309]"
              style={{ width: `${(CASE_B_SETTLEMENT.unmatchedAmount / CASE_B_SETTLEMENT.grossToCreditDifference) * 100}%` }}
            />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 text-[12px] tabular-nums">
            <span className="font-medium text-[#0B6B4F]">
              ₹118 ({CASE_B_SETTLEMENT.processingChargesFormatted} + {CASE_B_SETTLEMENT.gstFormatted})
            </span>
            <span className="font-semibold text-[#B45309]">
              {r.unmatchedGap}: {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
            </span>
          </div>
        </div>

        <p className="mt-2.5 border-t border-[#EFE3CC] pt-2 text-[12px] leading-relaxed text-[#5B6472]">
          {r.disclaimer}
        </p>
      </div>
    </div>
  );
}
