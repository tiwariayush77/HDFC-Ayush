/**
 * Dataset 3 — Illustrative Scenario: Case B (Settlement Discrepancy)
 * Strictly isolated from Dataset 1 (22 Dec 2026 BizView baseline)
 * and Dataset 2 (Case A ₹150 UPI transaction UPI-CASE-A-001).
 */
export const CASE_B_SETTLEMENT = {
  id: 'case_b_settlement_16800',
  classification: 'Settlement Batch',
  reference: 'ST-241224-018',
  date: '24 December 2026',
  grossEligibleSales: 16800,
  grossEligibleSalesFormatted: '₹16,800',
  processingCharges: 100,
  processingChargesFormatted: '₹100',
  gst: 18,
  gstFormatted: '₹18',
  verifiedDeductions: 118,
  verifiedDeductionsFormatted: '₹118',
  expectedNetSettlement: 16682,
  expectedNetSettlementFormatted: '₹16,682',
  bankCreditReceived: 16560,
  bankCreditReceivedFormatted: '₹16,560',
  grossToCreditDifference: 240,
  grossToCreditDifferenceFormatted: '₹240',
  unmatchedAmount: 122,
  unmatchedAmountFormatted: '₹122',
  summaryStatus: '₹122 unmatched',
} as const;

export type CaseBOutcomeId = 'b1_current' | 'b2_demo_followup';

/**
 * Separate deterministic demo outcome (B2) for Stage 7.2A.
 * Never overwrites CASE_B_SETTLEMENT above. Illustrative only — not real bank verification.
 */
export const CASE_B_OUTCOME_B2_DEMO = {
  id: 'b2_demo_followup' as const,
  label: 'B2 — Demo subsequent outcome',
  bankCreditReceived: 16682,
  bankCreditReceivedFormatted: '₹16,682',
  remainingUnmatched: 0,
  remainingUnmatchedFormatted: '₹0',
  summaryStatus: 'Demo outcome: matches expected net',
  explanation:
    'In this illustrative follow-up scenario, the bank credit matches the ₹16,682 expected net after ₹118 in verified deductions (₹100 processing + ₹18 GST), leaving ₹0 unmatched.',
  disclaimer:
    'Demo outcome only — not actual bank verification. Original settlement figures (₹16,560 received, ₹122 unmatched) remain unchanged.',
} as const;

