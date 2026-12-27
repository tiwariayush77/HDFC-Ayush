/**
 * Dataset 1 — Locked BizView Baseline (22 December 2026)
 * Strictly isolated from illustrative Case A and Case B scenarios.
 */
export const BIZVIEW_BASELINE = {
  id: 'baseline_2026_12_22',
  merchantName: 'Shree Enterprises',
  locationsLabel: '48 Locations',
  dateLabel: 'Today, 22 Dec 2026',
  dateFull: '22 December 2026',
  totalSales: 1158754,
  totalSalesFormatted: '₹11,58,754.00',
  totalSalesShortFormatted: '₹11,58,754',
  transactionCount: 153,
  deductions: 0,
  deductionsFormatted: '-₹0.00',
  deductionsPlainFormatted: '₹0.00',
  settledAmount: 1158754,
  settledAmountFormatted: '₹11,58,754.00',
  settledAmountShortFormatted: '₹11,58,754',
  pendingSettlement: 0,
  pendingSettlementFormatted: '₹0.00',
  pendingSettlementShortFormatted: '₹0',
  yesterdaySales: 1466428,
  yesterdaySalesFormatted: '₹14,66,428',
  salesVarianceAmountFormatted: '-₹3,07,674',
  salesVariancePercentExact: '-20.98%',
  salesVariancePercentLabel: '21% From Yesterday',
} as const;
