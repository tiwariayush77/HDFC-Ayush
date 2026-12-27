import { CASE_B_SETTLEMENT } from '../../data/caseB';

interface SettlementReconciliationProps {
  highlighted?: boolean;
}

/**
 * Reusable settlement reconciliation breakdown distinguishing:
 * 1) Expected net settlement (gross minus verified deductions)
 * 2) Unmatched amount (expected net minus bank credit)
 * 3) Gross-to-credit difference (₹240 = ₹118 verified + ₹122 unmatched)
 */
export function SettlementReconciliation({
  highlighted = false,
}: SettlementReconciliationProps) {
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
          Full reconciliation breakdown
        </h3>
        <p className="mt-1 text-[12.5px] text-[#5B6472]">
          Step-by-step comparison separating verified deductions from the remaining unmatched amount.
        </p>
      </div>

      {/* Step 1: Expected Net Calculation */}
      <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F6F8FB] p-3.5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#5B6472]">
          1. Expected net settlement
        </p>

        <dl className="mt-3 space-y-2 text-[13.5px]">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#343B48]">Gross eligible sales</dt>
            <dd className="font-semibold text-[#1A1F2C] tabular-nums">
              {CASE_B_SETTLEMENT.grossEligibleSalesFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− Processing charges</dt>
            <dd className="font-medium text-[#C93B3B] tabular-nums">
              −{CASE_B_SETTLEMENT.processingChargesFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− GST</dt>
            <dd className="font-medium text-[#C93B3B] tabular-nums">
              −{CASE_B_SETTLEMENT.gstFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[#E1E5ED] pt-2 text-[12.5px]">
            <dt className="text-[#5B6472]">Verified deductions subtotal</dt>
            <dd className="font-semibold text-[#343B48] tabular-nums">
              {CASE_B_SETTLEMENT.verifiedDeductionsFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[#D4DAE4] pt-2.5 text-[14px]">
            <dt className="font-semibold text-[#1A1F2C]">
              = Expected net settlement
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
          2. Compare against bank credit
        </p>

        <dl className="mt-3 space-y-2 text-[13.5px]">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#343B48]">Expected net settlement</dt>
            <dd className="font-semibold text-[#1A1F2C] tabular-nums">
              {CASE_B_SETTLEMENT.expectedNetSettlementFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-[#5B6472]">− Bank credit received</dt>
            <dd className="font-medium text-[#1A1F2C] tabular-nums">
              −{CASE_B_SETTLEMENT.bankCreditReceivedFormatted}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-[#D4DAE4] pt-2.5 text-[14px]">
            <dt className="font-semibold text-[#B45309]">= Unmatched amount</dt>
            <dd className="text-[15.5px] font-bold text-[#B45309] tabular-nums">
              {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
            </dd>
          </div>
        </dl>
      </div>

      {/* Step 3: Clear distinction between ₹240 and ₹122 */}
      <div className="rounded-[12px] border border-[#E2D2B6] bg-[#FFFBF2] p-3.5">
        <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#8A4A06]">
          3. Why ₹240 is not the unmatched amount
        </p>

        <p className="mt-2 text-[13px] leading-relaxed text-[#343B48] tabular-nums">
          <span className="font-semibold">
            {CASE_B_SETTLEMENT.grossEligibleSalesFormatted} −{' '}
            {CASE_B_SETTLEMENT.bankCreditReceivedFormatted} ={' '}
            {CASE_B_SETTLEMENT.grossToCreditDifferenceFormatted}
          </span>{' '}
          gross-to-credit difference.
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#343B48] tabular-nums">
          <span className="font-semibold text-[#0B6B4F]">
            {CASE_B_SETTLEMENT.verifiedDeductionsFormatted}
          </span>{' '}
          of this difference is explained by verified deductions (
          {CASE_B_SETTLEMENT.processingChargesFormatted} processing charges +{' '}
          {CASE_B_SETTLEMENT.gstFormatted} GST). The remaining{' '}
          <span className="font-semibold text-[#B45309]">
            {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
          </span>{' '}
          is unmatched.
        </p>

        {/* Visual split bar showing ₹240 = ₹118 explained + ₹122 unmatched */}
        <div className="mt-3.5">
          <div
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#EFE3CC]"
            role="img"
            aria-label="Of the ₹240 gross-to-credit difference, ₹118 is verified deductions and ₹122 is unmatched"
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
              Verified deductions: {CASE_B_SETTLEMENT.verifiedDeductionsFormatted}
            </span>
            <span className="font-semibold text-[#B45309]">
              Unmatched: {CASE_B_SETTLEMENT.unmatchedAmountFormatted}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
