import { BIZVIEW_BASELINE } from './baseline';
import { CASE_A_TRANSACTION } from './caseA';
import { CASE_B_SETTLEMENT } from './caseB';
import { HDFC_ERGO_CYBER_SACHET_URL } from './cyberInsuranceJourney';
import { CYBER_INSURANCE_RECOMMENDATION } from './recommendations';
import type { ActiveScreenContextId, AskVyaparActionId } from '../types/askVyapar';

export type KnowledgeDomainId =
  | 'payment_acceptance'
  | 'banking_financial'
  | 'protection'
  | 'business_operations'
  | 'support';

export type VyaparIntentId =
  | 'upi'
  | 'qr'
  | 'pos'
  | 'soundbox'
  | 'sms_pay'
  | 'card_acceptance'
  | 'dukandar_overdraft'
  | 'business_loans'
  | 'credit_cards'
  | 'vendor_payments'
  | 'cyber_insurance'
  | 'dukandar_suraksha'
  | 'health_insurance'
  | 'daily_collections'
  | 'transactions_case_a'
  | 'settlement_case_b'
  | 'settlement_baseline'
  | 'reports_downloads'
  | 'supplier_payables'
  | 'connected_context'
  | 'service_requests'
  | 'help_articles'
  | 'follow_through_status'
  | 'out_of_scope_forecast'
  | 'out_of_scope_peak_hour'
  | 'out_of_scope_staff'
  | 'out_of_scope_outlets';

export interface VyaparKnowledgeItem {
  id: VyaparIntentId;
  domain: KnowledgeDomainId;
  topic: string;
  intent: string;
  /** High-precision phrases checked first (scored higher than single keywords) */
  phrases: readonly string[];
  /** Single words or short stems */
  keywords: readonly string[];
  supportedFacts: readonly string[];
  relatedScreens: readonly ActiveScreenContextId[];
  availableActions: readonly AskVyaparActionId[];
  eligibilityNote?: string;
  source: string;
  restrictions: readonly string[];
  isCommercial: boolean;
  externalLink?: { label: string; href: string };
}

/**
 * Single maintainable product & business knowledge catalogue for Ask Vyapar.
 * Covers all 5 domains without inventing product pricing, approvals, device
 * ownership, or merchant-specific insurance entitlements.
 */
export const VYAPAR_KNOWLEDGE: readonly VyaparKnowledgeItem[] = [
  // ── Domain 1: Payment acceptance ──────────────────────────────────────
  {
    id: 'upi',
    domain: 'payment_acceptance',
    topic: 'UPI',
    intent: 'Explain UPI acceptance and collections',
    phrases: ['upi payment', 'upi collection', 'upi acceptance', 'upi qr'],
    keywords: ['upi', 'bhim', 'gpay', 'phonepe', 'paytm'],
    supportedFacts: [
      'UPI enables instant digital collections from customers directly into your linked settlement account.',
      'Shree Enterprises daily closing summary shows ₹31,400 collected via UPI (separate from the 22 Dec daily sales total).',
    ],
    relatedScreens: ['bizview', 'payments', 'transaction'],
    availableActions: ['open_help_landing'],
    source: 'SmartHub Vyapar baseline & daily closing demo',
    restrictions: ['Do not assume Soundbox ownership or UPI transaction fees.'],
    isCommercial: false,
  },
  {
    id: 'qr',
    domain: 'payment_acceptance',
    topic: 'QR payments',
    intent: 'Explain QR code payment acceptance',
    phrases: ['qr code', 'order qr', 'standee', 'scan and pay'],
    keywords: ['qr', 'standee', 'scanner'],
    supportedFacts: [
      'QR codes allow customers to scan and pay via UPI apps at the counter.',
      'You can find QR request entry points under BizView → Order and request.',
    ],
    relatedScreens: ['bizview', 'payments', 'help_landing'],
    availableActions: ['open_help_landing'],
    source: 'BizView Order and request & Help & Support',
    restrictions: ['QR ordering cannot be completed here yet.'],
    isCommercial: false,
  },
  {
    id: 'pos',
    domain: 'payment_acceptance',
    topic: 'POS acceptance',
    intent: 'Explain POS / mPOS device and card acceptance options',
    phrases: [
      'pos machine',
      'pos device',
      'card machine',
      'swipe machine',
      'apply for pos',
      'get a pos',
      'mpos device',
      'point of sale',
    ],
    keywords: ['pos', 'mpos', 'swipe', 'terminal', 'edc'],
    supportedFacts: [
      'POS and mPOS devices let businesses accept debit/credit card and contactless payments alongside QR.',
      'Help & Support includes a dedicated PoS/mPOS Device category for general guidance.',
    ],
    relatedScreens: ['payments', 'help_landing', 'bizview'],
    availableActions: [],
    eligibilityNote:
      'Pricing, MDR fees, device availability, and merchant eligibility are not loaded here. This does not assume whether you already have a POS device.',
    source: 'Help & Support categories (PoS/mPOS Device)',
    restrictions: [
      'Never assume merchant lacks a POS device.',
      'Suppress commercial CTA during unresolved payment/settlement/support journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'card_acceptance',
    domain: 'payment_acceptance',
    topic: 'Card acceptance',
    intent: 'Explain accepting debit and credit card payments',
    phrases: [
      'accept card',
      'card payment',
      'accept cards',
      'debit card',
      'credit card payment',
      'tap and pay',
      'contactless payment',
    ],
    keywords: ['contactless', 'tap'],
    supportedFacts: [
      'Card payments (debit, credit, and contactless) are typically accepted through a POS or mPOS terminal alongside QR.',
      'Shree Enterprises daily closing summary shows ₹16,800 collected via Card (separate from the 22 Dec daily sales total).',
    ],
    relatedScreens: ['payments', 'bizview', 'help_landing'],
    availableActions: [],
    eligibilityNote:
      'Exact terminal fees, settlement cycles, and eligibility depend on your active merchant setup and are not shown here.',
    source: 'SmartHub Vyapar daily closing demo & Help categories',
    restrictions: [
      'Do not assume merchant lacks a POS device.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'soundbox',
    domain: 'payment_acceptance',
    topic: 'Soundbox',
    intent: 'Explain Soundbox spoken UPI payment alerts',
    phrases: [
      'sound box',
      'audio alert',
      'voice alert',
      'spoken alert',
      'soundbox & qr',
      'get a soundbox',
    ],
    keywords: ['soundbox', 'speaker', 'voicebox'],
    supportedFacts: [
      'Soundbox provides instant spoken audio confirmation for incoming UPI payments during busy store hours.',
      'Help & Support lists a Soundbox & QR category, and BizView lists Soundbox under Order and request.',
    ],
    relatedScreens: ['bizview', 'payments', 'help_landing'],
    availableActions: [],
    eligibilityNote:
      'Rental pricing, device availability, and whether you need or qualify for a Soundbox are not verified here.',
    source: 'BizView Order and request & Help & Support',
    restrictions: [
      'Never assume merchant lacks a Soundbox.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'sms_pay',
    domain: 'payment_acceptance',
    topic: 'SMS Pay',
    intent: 'Explain remote payment collection via SMS payment links',
    phrases: [
      'collect money remotely',
      'remote payment',
      'payment link',
      'sms pay',
      'collect from distance',
      'send payment link',
      'online payment link',
      'pay remotely',
    ],
    keywords: ['smspay', 'remotely', 'remote'],
    supportedFacts: [
      'SMS Pay / payment links help merchants request digital payments remotely without the customer scanning a counter QR.',
      'Live link generation, SMS delivery, and charges depend on your enabled SmartHub Vyapar payment modes.',
    ],
    relatedScreens: ['payments', 'bizview'],
    availableActions: [],
    eligibilityNote:
      'Exact enablement status, per-transaction charges, and settlement limits for remote payment links are not available here yet.',
    source: 'SmartHub Vyapar payment acceptance',
    restrictions: [
      'Do not generate fake payment links or imply SMS Pay is already activated.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },

  // ── Domain 2: Banking & financial services ────────────────────────────
  {
    id: 'dukandar_overdraft',
    domain: 'banking_financial',
    topic: 'Dukandar Overdraft',
    intent: 'Explain Dukandar Overdraft working-capital facility',
    phrases: [
      'dukandar overdraft',
      'get an overdraft',
      'business overdraft',
      'working capital overdraft',
      'od facility',
    ],
    keywords: ['overdraft', 'working capital'],
    supportedFacts: [
      'Dukandar Overdraft is a working-capital concept for merchant businesses facing short-term cash-flow needs.',
      'Interest rates, credit limits, repayment rules, and eligibility criteria are not available here yet.',
    ],
    relatedScreens: ['bizview'],
    availableActions: [],
    eligibilityNote:
      'Never inferred from a supplier bill alone — no credit check, limit, or pre-approval has been run.',
    source: 'SmartHub Vyapar banking options',
    restrictions: [
      'Never imply pre-approval, limit, or eligibility.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'business_loans',
    domain: 'banking_financial',
    topic: 'Business loans',
    intent: 'Explain business loan information availability',
    phrases: ['business loan', 'merchant loan', 'shop loan', 'get a loan'],
    keywords: ['loan', 'loans', 'emi', 'borrowing'],
    supportedFacts: [
      'Business financing options such as merchant loans or overdrafts depend on separate bank assessment and eligibility.',
      'Loan offers, interest rates, tenure, and application flows are not available here yet.',
    ],
    relatedScreens: ['bizview'],
    availableActions: [],
    eligibilityNote:
      'No loan assessment, quote, or pre-approval is available here.',
    source: 'SmartHub Vyapar general product scope',
    restrictions: [
      'Do not fabricate interest rates, loan limits, or approvals.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'credit_cards',
    domain: 'banking_financial',
    topic: 'Business credit cards',
    intent: 'Explain business credit card information availability',
    phrases: [
      'business credit card',
      'commercial card',
      'credit card offer',
      'apply for credit card',
    ],
    keywords: ['credit card', 'corporate card'],
    supportedFacts: [
      'Business Credit Card is an option for separating business expenses.',
      'Card fees, credit limits, reward terms, and eligibility checks are not available here yet.',
    ],
    relatedScreens: ['bizview'],
    availableActions: ['open_grow_business'],
    eligibilityNote: 'Not pre-approved or automatically offered here.',
    source: 'SmartHub Vyapar recommendation catalogue concept',
    restrictions: [
      'Do not fabricate card limits, APR, or rewards.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'vendor_payments',
    domain: 'banking_financial',
    topic: 'Vendor Payments',
    intent: 'Explain Vendor Payments and tracking supplier payables',
    phrases: [
      'vendor payment',
      'pay supplier',
      'pay vendor',
      'distributor payment',
      'supplier payment',
    ],
    keywords: ['vendor', 'vendors'],
    supportedFacts: [
      'Vendor Payments helps organise confirmed supplier payables alongside your daily closing view.',
      'Outward bank transfers or vendor payouts cannot be initiated here yet.',
    ],
    relatedScreens: ['bizview'],
    availableActions: ['open_connected_context', 'explore_vendor_payments'],
    eligibilityNote:
      'Requires confirmed supplier payable details under Daily Closing → Connected business context.',
    source: 'Connected Business Context & recommendation catalogue',
    restrictions: [
      'Do not initiate or confirm real payouts.',
      'Do not infer a cash-flow gap from a supplier bill alone.',
    ],
    isCommercial: false,
  },

  // ── Domain 3: Protection ──────────────────────────────────────────────
  {
    id: 'cyber_insurance',
    domain: 'protection',
    topic: 'Cyber Insurance',
    intent: 'Explain Cyber Insurance and publicly described Cyber Sachet cover',
    phrases: [
      'cyber insurance',
      'cyber sachet',
      'cyber cover',
      'digital theft',
      'tell me about insurance',
      'what does cyber insurance cover',
      'online fraud insurance',
      'malware cover',
      'coverage limit',
      'sum insured',
      'identity theft',
    ],
    keywords: ['cyber', 'insurance', 'insurer', 'exclusion', 'exclusions', 'malware', 'phishing'],
    supportedFacts: [
      `${CYBER_INSURANCE_RECOMMENDATION.title}: "${CYBER_INSURANCE_RECOMMENDATION.observedDescription}"`,
      'Publicly described HDFC ERGO Cyber Sachet areas include unauthorised digital transaction losses, identity theft, data restoration & malware decontamination, hardware replacement resulting from malware, online shopping/sales risks, and multiple-device cover.',
      'Published highlights: plans starting at ₹2/day, 1-year policy period, zero deductibles (as published), and sum-insured range of ₹10,000 to ₹5 crore.',
    ],
    relatedScreens: ['bizview'],
    availableActions: ['open_cyber_insurance'],
    eligibilityNote:
      'Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording. Public plan facts are informational, not a confirmed merchant quote or pre-approval.',
    source: `SmartHub Vyapar listing & ${HDFC_ERGO_CYBER_SACHET_URL}`,
    restrictions: [
      'Always answer explicit user insurance questions factually even during unresolved issues.',
      'Never display the commercial Explore cover CTA during unresolved payment/settlement/support journeys or cooldowns.',
      'Do not claim personalised risk assessment, eligibility, or approval.',
    ],
    isCommercial: true,
    externalLink: {
      label: 'HDFC ERGO Cyber Sachet product information',
      href: HDFC_ERGO_CYBER_SACHET_URL,
    },
  },
  {
    id: 'dukandar_suraksha',
    domain: 'protection',
    topic: 'Dukandar Suraksha Shop Insurance',
    intent: 'Explain shop protection insurance options',
    phrases: [
      'protect my shop',
      'shop insurance',
      'dukandar suraksha',
      'fire and theft',
      'store insurance',
      'har risk se bacho',
      'shop cover',
    ],
    keywords: ['dukandar', 'suraksha', 'fire', 'theft', 'shop'],
    supportedFacts: [
      'BizView displays a promotional shop-protection banner referencing fire and theft cover (@ ₹16/day, *T&C Apply) and lists Dukandar Suraksha Shop Insurance as a concept.',
      'For digital-fraud protection, Cyber Insurance is also listed under Grow your business.',
    ],
    relatedScreens: ['bizview'],
    availableActions: [],
    eligibilityNote:
      'Full shop-insurance policy wording, sum insured, exclusions, and claim rules are not available here yet. No shop-risk check or quote was run.',
    source: 'BizView banners & protection overview',
    restrictions: [
      'Do not invent shop-insurance limits or eligibility.',
      'Suppress commercial CTA during unresolved journeys.',
    ],
    isCommercial: true,
  },
  {
    id: 'health_insurance',
    domain: 'protection',
    topic: 'Health Insurance',
    intent: 'Address health insurance inquiries honestly',
    phrases: ['health insurance', 'medical insurance', 'mediclaim', 'hospital cover'],
    keywords: ['health', 'mediclaim'],
    supportedFacts: [
      'Health Insurance plans, pricing, and enrolment are not available in SmartHub Vyapar here yet.',
      'Protection options currently listed here are Cyber Insurance (under Grow your business) and shop-protection information.',
    ],
    relatedScreens: ['bizview'],
    availableActions: [],
    eligibilityNote:
      'No health insurance quote, policy wording, or eligibility check is available here.',
    source: 'SmartHub Vyapar scope',
    restrictions: ['Never invent health-insurance plans, premiums, or terms.'],
    isCommercial: false,
  },

  // ── Domain 4: Business operations ─────────────────────────────────────
  {
    id: 'daily_collections',
    domain: 'business_operations',
    topic: 'Daily collections & sales',
    intent: 'Summarize today’s BizView baseline sales and yesterday comparison',
    phrases: [
      'sales today',
      'sales for yesterday',
      'compared with yesterday',
      'how are my sales',
      'daily collection',
      'total sales',
      'today collection',
      'business performance',
      'sales summary',
      'collection mix',
    ],
    keywords: ['sales', 'yesterday', 'collection', 'collections', 'revenue', '153', 'bizview', 'performing'],
    supportedFacts: [
      `On ${BIZVIEW_BASELINE.dateFull}, ${BIZVIEW_BASELINE.merchantName} recorded ${BIZVIEW_BASELINE.totalSalesShortFormatted} across ${BIZVIEW_BASELINE.transactionCount} transactions.`,
      `Yesterday's sales were ${BIZVIEW_BASELINE.yesterdaySalesFormatted} (${BIZVIEW_BASELINE.salesVarianceAmountFormatted}, about 21% lower).`,
      'Separately, the Shree Enterprises daily closing summary shows ₹48,200 (UPI ₹31,400 | Card ₹16,800).',
    ],
    relatedScreens: ['bizview', 'payments', 'profile'],
    availableActions: ['download_transaction_report_csv'],
    source: 'BizView Baseline (22 Dec 2026) & Daily Closing Demo',
    restrictions: ['Keep 22 Dec BizView baseline strictly separate from the daily closing demo.'],
    isCommercial: false,
  },
  {
    id: 'transactions_case_a',
    domain: 'business_operations',
    topic: 'Pending UPI payment',
    intent: 'Explain pending ₹150 UPI transaction status and next steps',
    phrases: [
      '150 payment',
      'why is my payment pending',
      'payment pending',
      'customer debited',
      'was the customer debited',
      'pay again',
      'upi-case-a-001',
      'is the payment settled',
      'what happened to my',
      'what should i do next',
      'unresolved transaction',
      'unresolved payment',
      'pending transaction',
      'stuck payment',
      'explain the status of upi-case-a-001',
      'status of upi-case-a-001',
      'understand payment status',
      'payment status',
    ],
    keywords: ['150', 'pending', 'debited', 'acquirer', 'main store', 'unresolved'],
    supportedFacts: [
      `${CASE_A_TRANSACTION.reference}: ${CASE_A_TRANSACTION.amountFormatted} ${CASE_A_TRANSACTION.mode} at ${CASE_A_TRANSACTION.outlet} (${CASE_A_TRANSACTION.date}, ${CASE_A_TRANSACTION.time}).`,
      'Customer debit is recorded, but final acquirer confirmation has not matched and settlement credit remains pending confirmation.',
      'Check the transaction status before asking the customer to pay again.',
    ],
    relatedScreens: ['transaction', 'support_draft_case_a', 'payments'],
    availableActions: ['inspect_case_a', 'open_support_draft_case_a'],
    source: 'Transaction record',
    restrictions: [
      'Strictly suppress all commercial promotions.',
      'Never mix with the 22 Dec BizView baseline or settlement batch.',
    ],
    isCommercial: false,
  },
  {
    id: 'settlement_case_b',
    domain: 'business_operations',
    topic: 'Settlement difference',
    intent: 'Explain ₹16,800 settlement batch and ₹122 unmatched difference',
    phrases: [
      'settlement difference',
      '122 mismatch',
      'less than expected',
      'settlement deductions',
      'st-241224-018',
      'unmatched amount',
      'processing charge',
      'why did i receive less',
      'settlement mismatch',
      'short settlement',
      'settlement down',
      'settlement is down',
      'settlement less',
      'settlement is less',
      'settlement pending',
      'why is my settlement',
      'received less',
      'less credited',
      '122 difference',
      'how much was deducted',
      'shortfall',
    ],
    keywords: ['122', '240', '16800', '16,800', '16560', '16,560', '16682', '16,682', '118', 'gst', 'mismatch', 'discrepancy', 'unmatched', 'short', 'shortfall'],
    supportedFacts: [
      `${CASE_B_SETTLEMENT.reference} (${CASE_B_SETTLEMENT.date}): Gross eligible sales ${CASE_B_SETTLEMENT.grossEligibleSalesFormatted}, verified deductions ${CASE_B_SETTLEMENT.verifiedDeductionsFormatted} (₹100 processing + ₹18 GST), expected net ${CASE_B_SETTLEMENT.expectedNetSettlementFormatted}.`,
      `Bank credit received was ${CASE_B_SETTLEMENT.bankCreditReceivedFormatted}, leaving ${CASE_B_SETTLEMENT.unmatchedAmountFormatted} unmatched (reason not yet confirmed).`,
    ],
    relatedScreens: ['settlements', 'support_draft_case_b'],
    availableActions: ['inspect_case_b', 'open_support_draft_case_b'],
    source: 'Settlement batch ST-241224-018',
    restrictions: [
      'Strictly suppress all commercial promotions.',
      'Never fabricate the cause of the unmatched ₹122.',
    ],
    isCommercial: false,
  },
  {
    id: 'settlement_baseline',
    domain: 'business_operations',
    topic: 'Today’s settlement',
    intent: 'Explain 22 December 2026 baseline settlement status',
    phrases: [
      "today's settlement",
      'todays settlement',
      'explain settlement',
      '22 dec settlement',
      'settlement status',
      'settled amount',
    ],
    keywords: ['settlement', 'settled', 'deduction', 'deductions'],
    supportedFacts: [
      `On ${BIZVIEW_BASELINE.dateFull}, all ${BIZVIEW_BASELINE.totalSalesFormatted} across ${BIZVIEW_BASELINE.transactionCount} transactions are settled.`,
      `Deductions are ${BIZVIEW_BASELINE.deductionsPlainFormatted} and pending settlement is ${BIZVIEW_BASELINE.pendingSettlementFormatted}.`,
    ],
    relatedScreens: ['bizview', 'settlements', 'profile'],
    availableActions: ['download_transaction_report_csv'],
    source: 'BizView Baseline (22 Dec 2026)',
    restrictions: ['Do not confuse with settlement batch ST-241224-018 (24 Dec).'],
    isCommercial: false,
  },
  {
    id: 'reports_downloads',
    domain: 'business_operations',
    topic: 'Reports & downloads',
    intent: 'Provide direct transaction report CSV download and Reports steps',
    phrases: [
      'download report',
      'download my transaction report',
      'download a transaction report',
      'transaction report',
      'custom report',
      'report contain',
      'what information does a transaction report',
      'mpr report',
      'export csv',
    ],
    keywords: ['report', 'reports', 'download', 'csv', 'export', 'mpr', 'statement'],
    supportedFacts: [
      'You can download a sample transaction CSV directly from Ask Vyapar or Help & Support → Reports.',
      'The CSV contains sample records only — it is not an official bank statement.',
      'Manual steps: 1. Navigate to BizView · 2. Go to Reports · 3. Click Transaction · 4. Select Save report · 5. Click Proceed.',
    ],
    relatedScreens: ['help_reports', 'help_landing', 'bizview', 'payments', 'profile'],
    availableActions: ['download_transaction_report_csv', 'open_help_reports'],
    source: 'Help & Support Reports guide & CSV export',
    restrictions: ['Always disclose that the CSV is a sample summary, not a bank statement.'],
    isCommercial: false,
  },
  {
    id: 'supplier_payables',
    domain: 'business_operations',
    topic: 'Supplier payables',
    intent: 'Report confirmed supplier payables from Connected Business Context',
    phrases: [
      'how much do i owe',
      'owe my supplier',
      'supplier payable',
      'next payment due',
      'sharma pharma',
      'due date',
      'upcoming bill',
    ],
    keywords: ['supplier', 'distributor', 'payable', 'owe', 'khatabook', 'invoice'],
    supportedFacts: [
      'Confirmed supplier bills uploaded via Daily Closing → Connected business context are tracked separately from BizView sales and daily collections.',
    ],
    relatedScreens: ['bizview'],
    availableActions: ['open_connected_context'],
    source: 'Connected Business Context (user-confirmed local record)',
    restrictions: ['Never fabricate supplier names, balances, or due dates if none are confirmed.'],
    isCommercial: false,
  },
  {
    id: 'connected_context',
    domain: 'business_operations',
    topic: 'Connected business context',
    intent: 'Explain uploading supplier bills or Khatabook exports',
    phrases: [
      'connected business context',
      'upload supplier bill',
      'upload khatabook',
      'connect ledger',
      'sync tally',
    ],
    keywords: ['upload', 'ledger', 'tally', 'zoho'],
    supportedFacts: [
      'Connected business context lets you add a supplier bill (PDF/image) or Khatabook export (PDF/Excel) to review supplier dues alongside your daily summary.',
      'Live bank or accounting sync isn’t connected here yet.',
    ],
    relatedScreens: ['bizview'],
    availableActions: ['open_connected_context'],
    source: 'ConnectedBusinessContext sheet',
    restrictions: ['Do not claim live integrations or real-time sync.'],
    isCommercial: false,
  },

  // ── Domain 5: Support ─────────────────────────────────────────────────
  {
    id: 'service_requests',
    domain: 'support',
    topic: 'Support & service requests',
    intent: 'Explain raising a support request and prefilled drafts',
    phrases: [
      'raise a support request',
      'raise support',
      'raise a ticket',
      'service request',
      'contact support',
      'create ticket',
      'prefilled draft',
      'what details are included in this draft',
      'support request',
    ],
    keywords: ['ticket', 'complaint', 'escalate', 'support', 'draft'],
    supportedFacts: [
      'You can prepare a support request directly from Transaction (for UPI-CASE-A-001) or Settlements (for ST-241224-018) so reference details carry forward automatically.',
      'Saved requests are not submitted to HDFC Bank yet, and no bank ticket ID is created.',
    ],
    relatedScreens: ['help_landing', 'support_draft_case_a', 'support_draft_case_b', 'transaction', 'settlements'],
    availableActions: ['open_support_draft_case_a', 'open_support_draft_case_b', 'open_help_landing'],
    source: 'SupportDraftView & Help & Support',
    restrictions: ['Never claim a real ticket was submitted.'],
    isCommercial: false,
  },
  {
    id: 'help_articles',
    domain: 'support',
    topic: 'Help & Support categories',
    intent: 'List available Help & Support topics and guides',
    phrases: [
      'what help categories',
      'help categories',
      'help topics',
      'help and support',
      'help articles',
      'follow up on a pending',
    ],
    keywords: ['help', 'guide', 'article', 'faq'],
    supportedFacts: [
      'Help & Support covers six areas: Profile, Payments, Settlements, Reports, PoS/mPOS Device, and Soundbox & QR.',
      'Full step-by-step instructions and direct CSV download are available under Reports.',
    ],
    relatedScreens: ['help_landing', 'help_reports'],
    availableActions: ['open_help_landing', 'open_help_reports'],
    source: 'HelpLandingView',
    restrictions: ['Keep guidance factual to existing sections.'],
    isCommercial: false,
  },
  {
    id: 'follow_through_status',
    domain: 'support',
    topic: 'Verification & follow-through status',
    intent: 'Explain Saved · Not submitted to bank request status',
    phrases: [
      'saved not submitted to bank',
      'not submitted to bank',
      'saved request status',
      'awaiting bank verification',
      'real support ticket',
      'submitted to the bank',
      'ticket created',
      'follow through',
      'has it been submitted',
    ],
    keywords: ['verification', 'awaiting', 'submitted'],
    supportedFacts: [
      'Saved support requests have not been submitted to HDFC Bank yet.',
      'No ticket ID has been generated, and bank verification has not started.',
    ],
    relatedScreens: ['support_draft_case_a', 'support_draft_case_b', 'transaction', 'settlements'],
    availableActions: [],
    source: 'Support request status',
    restrictions: ['Never imply live bank verification or SLA timelines.'],
    isCommercial: false,
  },

  // ── Explicit out-of-scope guards ──────────────────────────────────────
  {
    id: 'out_of_scope_forecast',
    domain: 'business_operations',
    topic: 'Sales forecasting',
    intent: 'Explain forecasts are unavailable',
    phrases: ['next week', 'sales forecast', 'predict sales'],
    keywords: ['predict', 'forecast', 'projection'],
    supportedFacts: [
      "Sales forecasts aren't available here. I can help with today's ₹11,58,754 total, yesterday's ₹14,66,428 figure, or settlement details.",
    ],
    relatedScreens: ['bizview'],
    availableActions: [],
    source: 'Prototype scope boundary',
    restrictions: ['Never fabricate forecasts.'],
    isCommercial: false,
  },
  {
    id: 'out_of_scope_peak_hour',
    domain: 'business_operations',
    topic: 'Hourly sales breakdown',
    intent: 'Explain hourly timestamps are unavailable',
    phrases: ['peak hour', 'busiest hour', 'time of day'],
    keywords: ['hourly', 'busiest'],
    supportedFacts: [
      "Hourly sales breakdowns aren't available here because individual timestamps for today's 153 transactions aren't loaded.",
    ],
    relatedScreens: ['bizview', 'payments'],
    availableActions: [],
    source: 'Prototype scope boundary',
    restrictions: ['Never invent hourly sales patterns.'],
    isCommercial: false,
  },
  {
    id: 'out_of_scope_staff',
    domain: 'support',
    topic: 'Staff & user management',
    intent: 'Explain adding users/roles is unavailable',
    phrases: ['create new user', 'add staff', 'add user', 'change permission'],
    keywords: ['permission', 'permissions'],
    supportedFacts: [
      "Adding staff or changing account permissions isn't available here. You can check the Profile category in Help & Support for general guidance.",
    ],
    relatedScreens: ['profile', 'help_landing'],
    availableActions: ['open_help_landing'],
    source: 'Prototype scope boundary',
    restrictions: ['Never claim user accounts or roles were modified.'],
    isCommercial: false,
  },
  {
    id: 'out_of_scope_outlets',
    domain: 'business_operations',
    topic: 'Outlet-level comparison',
    intent: 'Explain outlet-level sales breakdown is unavailable',
    phrases: ['compare my outlet', 'outlet sales', '48 location', 'zero qr'],
    keywords: ['outlet', 'outlets', 'branch', 'branches'],
    supportedFacts: [
      "Outlet-by-outlet sales numbers aren't available here. I can show the combined business total for Shree Enterprises (₹11,58,754 across 153 transactions on 22 December 2026).",
    ],
    relatedScreens: ['bizview', 'profile'],
    availableActions: [],
    source: 'Prototype scope boundary',
    restrictions: ['Never fabricate individual outlet numbers.'],
    isCommercial: false,
  },
] as const;

export const VYAPAR_KNOWLEDGE_BY_ID: Record<VyaparIntentId, VyaparKnowledgeItem> =
  Object.fromEntries(VYAPAR_KNOWLEDGE.map((item) => [item.id, item])) as Record<
    VyaparIntentId,
    VyaparKnowledgeItem
  >;
