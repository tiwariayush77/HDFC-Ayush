/**
 * Dataset 2 — Illustrative Scenario: Case A (Pending ₹150 UPI Payment)
 * Strictly isolated from Dataset 1 (22 Dec 2026 BizView baseline)
 * and Dataset 3 (Case B settlement discrepancy ST-241224-018).
 */
export type TransactionStepState = 'recorded' | 'confirmed_sample' | 'not_matched' | 'pending';

export interface TransactionStatusStep {
  stepNumber: number;
  label: string;
  status: string;
  detail: string;
  state: TransactionStepState;
}

export const CASE_A_TRANSACTION = {
  id: 'case_a_upi_150',
  classification: 'UPI Payment',
  reference: 'UPI-CASE-A-001',
  date: '24 December 2026',
  time: '2:12 PM',
  outlet: 'Main Store',
  amount: 150,
  amountFormatted: '₹150.00',
  mode: 'UPI',
  summaryStatus: 'Pending confirmation',
  merchantImplication:
    'The customer’s account shows a debit, but final acquirer matching and settlement credit are still unconfirmed. Do not treat this payment as settled yet.',
  steps: [
    {
      stepNumber: 1,
      label: 'Payment initiated',
      status: 'Recorded.',
      detail: 'The ₹150.00 UPI payment attempt is recorded for Main Store.',
      state: 'recorded',
    },
    {
      stepNumber: 2,
      label: 'Customer debit',
      status: 'Recorded.',
      detail:
        'The amount appears debited from the customer’s account. This alone does not confirm final settlement to your account.',
      state: 'confirmed_sample',
    },
    {
      stepNumber: 3,
      label: 'Final acquirer confirmation',
      status: 'Not matched.',
      detail:
        'Final acquirer confirmation has not matched this payment yet.',
      state: 'not_matched',
    },
    {
      stepNumber: 4,
      label: 'Merchant settlement credit',
      status: 'Pending confirmation.',
      detail:
        'Credit to your account remains pending until acquirer matching is confirmed.',
      state: 'pending',
    },
  ] as TransactionStatusStep[],
} as const;
