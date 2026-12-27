import { BIZVIEW_BASELINE } from '../data/baseline';
import { CASE_A_TRANSACTION } from '../data/caseA';
import { CASE_B_SETTLEMENT } from '../data/caseB';
import type { ConfirmedSupplierContext } from '../data/connectedContext';
import { HDFC_ERGO_CYBER_SACHET_URL } from '../data/cyberInsuranceJourney';
import { CYBER_INSURANCE_RECOMMENDATION } from '../data/recommendations';
import {
  VYAPAR_KNOWLEDGE,
  VYAPAR_KNOWLEDGE_BY_ID,
  type VyaparIntentId,
  type VyaparKnowledgeItem,
} from '../data/vyaparKnowledge';
import type {
  ActiveScreenContextId,
  AdviceRecommendationCard,
  AskVyaparAction,
  AskVyaparExternalLink,
  AskVyaparMessage,
  ScreenAssistantContext,
} from '../types/askVyapar';
import type { NavTabId } from '../types/shell';
import { TRANSLATIONS, type LanguageCode } from '../i18n';
import type { CrossSellDecision } from './crossSellEngine';

export interface ResolvedAnswer {
  text: string;
  datasetTag?: string;
  bullets?: string[];
  actions?: AskVyaparAction[];
  recommendationCard?: AdviceRecommendationCard;
  externalLink?: AskVyaparExternalLink;
}

export const SCREEN_LABELS: Record<ActiveScreenContextId, string> = {
  bizview: 'BizView',
  transaction: 'Transaction',
  settlements: 'Settlements',
  payments: 'Payments',
  profile: 'Profile',
  help_landing: 'Help & Support',
  help_reports: 'Reports',
  support_draft_case_a: 'Support Request — ₹150 UPI',
  support_draft_case_b: 'Support Request — Settlement',
};

export const FULL_SCREEN_TRY_ASKING = [
  'Sales for Yesterday',
  "Explain today's settlement",
  'What happened to my ₹150 payment?',
  'Explain the ₹122 mismatch',
  'How do I download a transaction report?',
] as const;

const REPORT_DOWNLOAD_STEPS = [
  '1. Navigate to BizView',
  '2. Go to Reports',
  '3. Click Transaction',
  '4. Select Save report',
  '5. Click Proceed',
];

const DIRECT_REPORT_CARD: AdviceRecommendationCard = {
  label: 'Direct action',
  title: 'Transaction report (CSV)',
  whyRelevant:
    'Download a sample transaction summary directly without following all five navigation steps.',
  outcome: 'Exports a sample CSV — not an official bank statement.',
  ctaLabel: 'Download transaction report',
  actionId: 'download_transaction_report_csv',
};

const TYPO_REPLACEMENTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/\binsurenc[ea]\b|\binsuranc\b|\binsurnce\b|\binsurace\b/g, 'insurance'],
  [/\bsyber\b|\bcybr\b|\bciber\b/g, 'cyber'],
  [/\bsondbox\b|\bsoundbx\b|\bsound box\b/g, 'soundbox'],
  [/\boverdaft\b|\boverdrft\b|\bover draft\b/g, 'overdraft'],
  [/\bsettlemnt\b|\bsetlement\b|\bsettlment\b/g, 'settlement'],
  [/\btransction\b|\btransacton\b|\btransection\b/g, 'transaction'],
  [/\bpaymnt\b|\bpayemnt\b|\bpaymet\b/g, 'payment'],
  [/\brepot\b|\breoprt\b|\breprts\b/g, 'report'],
  [/\bsuplier\b|\bsupplir\b|\bsuplyer\b/g, 'supplier'],
  [/\bsuport\b|\bsuppport\b/g, 'support'],
  [/\bmismach\b|\bmismtch\b/g, 'mismatch'],
  [/\bsmspay\b/g, 'sms pay'],
  [/\bpanding\b|\bpendng\b/g, 'pending'],
  [/\bremotly\b|\bremotley\b/g, 'remotely'],
  [/\bkhatabok\b|\bkhata book\b/g, 'khatabook'],
  [/\bcardmachine\b/g, 'card machine'],
  [/\bposmachine\b/g, 'pos machine'],
  [/\bwhats\b|\bwhat's\b/g, 'what is'],
  [/\btodays\b/g, "today's"],
];

const UNRESOLVED_ISSUE_INTENTS = new Set<VyaparIntentId>([
  'transactions_case_a',
  'settlement_case_b',
  'service_requests',
  'follow_through_status',
]);

const MIXED_LANGUAGE_ALIASES: ReadonlyArray<readonly [RegExp, string]> = [
  // Pending / Hindi / Hinglish / Indic
  [/बकाया|लंबित|पेंडिंग|बाकी|বাঁকী|বাকি|બાકી|நிலுவை|ಬಾಕಿ|ബാക്കി|बाकी|ਬਕਾਇਆ|mera pending|mera payment|mera paisa/gi, ' pending payment '],
  // Settlement
  [/निपटान|सेटलमेंट|செட்டில்மென்ட்|தீர்வு|ಇತ್ಯರ್ಥ|സെറ്റിൽമെന്റ്|ਸੈਟਲਮੈਂਟ|સેટલમેન્ટ|সেটেলমেন্ট|নিষ্পত্তি/gi, ' settlement '],
  // Collections / sales
  [/बिक्री|वसूली|ਕੁਲ ਵਿਕਰੀ|ਵਿਕਰੀ|ਵਸੂਲੀ|விற்பனை|வசூல்|ಮಾರಾಟ|ಸಂಗ್ರಹ|വിൽപ്പന|ശേഖരം|বিক্রি|আদায়|વેચાણ|વસૂલાત|कलेक्शन|aaj ka sale|aaj ki bikri/gi, ' today sales collections '],
  // Compare yesterday
  [/कल|গতকাল|ગઈકાલ|நேற்று|ನಿನ್ನೆ|ഇന്നലെ|ਕੱਲ੍ਹ|kal se|compare|tulna/gi, ' yesterday compare '],
  // Fraud / cyber insurance
  [/धोखाधड़ी|फ्रॉड|साइबर|बीमा|மோசடி|காப்பீடு|ವಂಚನೆ|ವಿಮೆ|തട്ടിപ്പ്|ഇൻഷുറൻസ്|ਧੋਖਾਧੜੀ|ਬੀਮਾ|છેતરપિંડી|વીમો|জালিয়াতি|বীমা|suraksha/gi, ' cyber insurance fraud '],
  // Report download
  [/रिपोर्ट|डाउनलोड|அறிக்கை|பதிவிறக்கம்|ವರದಿ|ಡೌನ್‌ಲೋಡ್|റിപ്പോർട്ട്|ഡൗൺലോഡ്|ਰਿਪੋਰਟ|ਡਾਊਨਲੋਡ|રિપોર્ટ|ડાઉનલોડ|রিপোর্ট|ডাউনলোড/gi, ' download transaction report '],
];

function normalizeQuery(raw: string): string {
  let text = raw
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.,;:()+]+/g, ' ')
    .replace(/\s+/g, ' ');
  for (const [pattern, replacement] of TYPO_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  for (const [pattern, replacement] of MIXED_LANGUAGE_ALIASES) {
    text = text.replace(pattern, replacement);
  }
  return text.replace(/\s+/g, ' ').trim();
}

function hasExplicitBaselineDate(normalizedQuery: string): boolean {
  return (
    normalizedQuery.includes("today's settlement") ||
    normalizedQuery.includes('today settlement') ||
    normalizedQuery.includes('todays settlement') ||
    normalizedQuery.includes('22 dec') ||
    normalizedQuery.includes('22 december') ||
    normalizedQuery.includes('baseline') ||
    normalizedQuery.includes('bizview settlement')
  );
}

function hasExplicitCaseBReference(normalizedQuery: string): boolean {
  return (
    normalizedQuery.includes('st-241224-018') ||
    normalizedQuery.includes('st 241224 018') ||
    normalizedQuery.includes('122') ||
    normalizedQuery.includes('16800') ||
    normalizedQuery.includes('16 800') ||
    normalizedQuery.includes('16560') ||
    normalizedQuery.includes('16 560') ||
    normalizedQuery.includes('16682') ||
    normalizedQuery.includes('16 682') ||
    normalizedQuery.includes('240') ||
    normalizedQuery.includes('mismatch') ||
    normalizedQuery.includes('discrepancy') ||
    normalizedQuery.includes('unmatched') ||
    normalizedQuery.includes('difference') ||
    normalizedQuery.includes('received less') ||
    normalizedQuery.includes('less than expected') ||
    normalizedQuery.includes('short settlement') ||
    normalizedQuery.includes('shortfall')
  );
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholeTerm(haystack: string, term: string): boolean {
  const pattern = new RegExp(`(^|\\s)${escapeRegex(term)}(\\s|$)`, 'i');
  return pattern.test(haystack);
}

/**
 * Screen-aware context builder.
 * Suggested presets are contextual to the active screen, while the engine
 * itself answers ANY typed question across all knowledge domains.
 */
export function getScreenAssistantContext(
  activeTab: NavTabId,
  activeScreen: ActiveScreenContextId,
  language: LanguageCode = 'en'
): ScreenAssistantContext {
  if (language !== 'en') {
    const tr = TRANSLATIONS[language].askVyapar;
    const screenMap: Partial<Record<ActiveScreenContextId, string>> = {
      bizview: tr.screens.bizview,
      transaction: tr.screens.transaction,
      payments: tr.screens.payments,
      settlements: tr.screens.settlements,
      profile: tr.screens.profile,
      help_landing: TRANSLATIONS[language].help.title,
      help_reports: TRANSLATIONS[language].bizview.reports,
      support_draft_case_a: tr.screens.transaction,
      support_draft_case_b: tr.screens.settlements,
    };
    return {
      screenId: activeScreen,
      tabId: activeTab,
      screenLabel: screenMap[activeScreen] ?? SCREEN_LABELS[activeScreen],
      greeting: tr.replies.defaultNote,
      suggestedPrompts: [
        tr.suggestions.pendingPayments,
        tr.suggestions.explainSettlement,
        tr.suggestions.summariseCollections,
        tr.suggestions.reportHelp,
      ],
      inputPlaceholder: tr.inputPlaceholder,
    };
  }

  switch (activeScreen) {
    case 'help_reports':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.help_reports,
        greeting:
          'Download the transaction report directly here, or ask any question across payments, settlements, or protection.',
        suggestedPrompts: [
          'How do I download a transaction report?',
          'How do I create a custom report?',
          'What information does a transaction report contain?',
        ],
        inputPlaceholder: 'Ask about reports or any SmartHub topic...',
      };
    case 'help_landing':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.help_landing,
        greeting:
          'Find help across Profile, Payments, Settlements, Reports, PoS/mPOS Device, or Soundbox & QR — or ask anything directly.',
        suggestedPrompts: [
          'How do I download a transaction report?',
          'What help categories are available?',
          'How can I follow up on a pending payment or settlement?',
        ],
        inputPlaceholder: 'Ask about help topics, products, or reports...',
      };
    case 'support_draft_case_a':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.support_draft_case_a,
        greeting: `This draft holds the details for ${CASE_A_TRANSACTION.reference} (${CASE_A_TRANSACTION.amountFormatted} ${CASE_A_TRANSACTION.mode}, ${CASE_A_TRANSACTION.outlet}). Nothing has been submitted to the bank.`,
        suggestedPrompts: [
          'What details are included in this draft?',
          'Was the customer debited?',
          'What does Saved · Not submitted to bank mean?',
        ],
        inputPlaceholder: 'Ask about UPI-CASE-A-001 or any topic...',
      };
    case 'support_draft_case_b':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.support_draft_case_b,
        greeting: `This draft holds the details for ${CASE_B_SETTLEMENT.reference} (${CASE_B_SETTLEMENT.unmatchedAmountFormatted} unmatched after ${CASE_B_SETTLEMENT.verifiedDeductionsFormatted} in verified deductions). Nothing has been submitted to the bank.`,
        suggestedPrompts: [
          'What details are included in this draft?',
          'Explain the ₹122 mismatch',
          'What does Saved · Not submitted to bank mean?',
        ],
        inputPlaceholder: 'Ask about ST-241224-018 or any topic...',
      };
    case 'transaction':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.transaction,
        greeting: `Ask about ${CASE_A_TRANSACTION.reference} (${CASE_A_TRANSACTION.amountFormatted} ${CASE_A_TRANSACTION.mode}, ${CASE_A_TRANSACTION.date}) or any SmartHub Vyapar topic.`,
        suggestedPrompts: [
          'What happened to my ₹150 payment?',
          'Was the customer debited?',
          'Should I ask the customer to pay again?',
          'What should I do next?',
        ],
        inputPlaceholder: 'Ask about this payment or any topic...',
      };
    case 'settlements':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.settlements,
        greeting: `Ask about ${CASE_B_SETTLEMENT.reference} (${CASE_B_SETTLEMENT.expectedNetSettlementFormatted} expected vs ${CASE_B_SETTLEMENT.bankCreditReceivedFormatted} credited), 22 Dec settlement, or any topic.`,
        suggestedPrompts: [
          'Why did I receive less than expected?',
          'Explain the ₹122 mismatch',
          'What are my settlement deductions?',
          "Explain today's settlement",
        ],
        inputPlaceholder: 'Ask about ST-241224-018 or any topic...',
      };
    case 'payments':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.payments,
        greeting:
          'Ask about sales, UPI/QR, POS, Soundbox, SMS Pay, reports, or protection.',
        suggestedPrompts: [
          'What happened to my ₹150 payment?',
          'What are my sales today?',
          'How do I download a transaction report?',
        ],
        inputPlaceholder: 'Ask about payments, POS, Soundbox, or reports...',
      };
    case 'profile':
      return {
        screenId: activeScreen,
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.profile,
        greeting: `Managing ${BIZVIEW_BASELINE.merchantName} (${BIZVIEW_BASELINE.locationsLabel}). Ask about sales, settlements, reports, or services.`,
        suggestedPrompts: [
          'What are my sales today?',
          "Explain today's settlement",
          'How do I download a transaction report?',
        ],
        inputPlaceholder: 'Ask about your business or any topic...',
      };
    case 'bizview':
    default:
      return {
        screenId: 'bizview',
        tabId: activeTab,
        screenLabel: SCREEN_LABELS.bizview,
        greeting: `${BIZVIEW_BASELINE.totalSalesShortFormatted} collected across ${BIZVIEW_BASELINE.transactionCount} transactions on ${BIZVIEW_BASELINE.dateFull}, with ${BIZVIEW_BASELINE.deductionsPlainFormatted} deducted.`,
        suggestedPrompts: [
          'How are my sales compared with yesterday?',
          "Explain today's settlement",
          'How do I download a transaction report?',
          'Tell me about Cyber Insurance',
        ],
        inputPlaceholder: 'Ask about sales, settlements, insurance, POS...',
      };
  }
}

interface ScoredIntent {
  item: VyaparKnowledgeItem;
  score: number;
}

/**
 * Step 1 & 2 of the global pipeline:
 * Match explicit intents across the full VYAPAR_KNOWLEDGE dataset regardless of active screen.
 */
function detectIntents(
  normalizedQuery: string,
  activeScreen: ActiveScreenContextId,
  conversationHistory?: readonly AskVyaparMessage[],
  selectedRecordId?: 'case_a' | 'case_b' | null
): ScoredIntent[] {
  const matches: ScoredIntent[] = [];

  for (const item of VYAPAR_KNOWLEDGE) {
    let score = 0;

    for (const phrase of item.phrases) {
      if (normalizedQuery.includes(phrase)) {
        score += 6 + Math.min(4, Math.floor(phrase.length / 8));
      }
    }

    for (const keyword of item.keywords) {
      if (keyword.includes(' ')) {
        if (normalizedQuery.includes(keyword)) {
          score += 4;
        }
      } else if (containsWholeTerm(normalizedQuery, keyword)) {
        score += 3;
      }
    }

    if (score > 0) {
      // Tiny screen affinity only for tie-breaking genuinely identical scores
      if (item.relatedScreens.includes(activeScreen)) {
        score += 0.25;
      }
      matches.push({ item, score });
    }
  }

  // Deduplicate/suppress closely overlapping intents so the clearest wins
  const hasId = (id: VyaparIntentId) => matches.some((m) => m.item.id === id);
  const explicitBaseline = hasExplicitBaselineDate(normalizedQuery);
  const explicitCaseB = hasExplicitCaseBReference(normalizedQuery);
  const caseBSelectedOrActive =
    selectedRecordId === 'case_b' ||
    activeScreen === 'settlements' ||
    activeScreen === 'support_draft_case_b';
  const caseASelectedOrActive =
    selectedRecordId === 'case_a' ||
    activeScreen === 'transaction' ||
    activeScreen === 'support_draft_case_a';

  // Precedence Rule 1 & 3: Selected/active settlement record beats baseline on ambiguous
  // settlement/deduction/pending questions, UNLESS user explicitly asked for today's (22 Dec) baseline.
  const isAmbiguousSettlementQuestion =
    !explicitBaseline &&
    (normalizedQuery.includes('settlement') ||
      normalizedQuery.includes('deduct') ||
      normalizedQuery.includes('less') ||
      normalizedQuery.includes('down') ||
      normalizedQuery.includes('short') ||
      normalizedQuery.includes('pending') ||
      normalizedQuery.includes('difference'));

  const isExplicitPaymentIssue =
    hasId('transactions_case_a') ||
    normalizedQuery.includes('pending payment') ||
    normalizedQuery.includes('payment pending') ||
    normalizedQuery.includes('upi-case-a-001') ||
    normalizedQuery.includes('150');

  if (
    caseBSelectedOrActive &&
    isAmbiguousSettlementQuestion &&
    !isExplicitPaymentIssue &&
    !hasId('settlement_case_b') &&
    !normalizedQuery.includes('report')
  ) {
    matches.push({ item: VYAPAR_KNOWLEDGE_BY_ID.settlement_case_b, score: 10 });
  }

  // On non-settlement screens with no explicit date or record selected,
  // "Why is my settlement down?" / "settlement pending?" / "received less?" should still prefer Case B
  // rather than claiming ₹0 pending/deductions blindly.
  if (
    !explicitBaseline &&
    !hasId('settlement_case_b') &&
    (normalizedQuery.includes('settlement down') ||
      normalizedQuery.includes('settlement is down') ||
      normalizedQuery.includes('settlement pending') ||
      normalizedQuery.includes('settlement less') ||
      normalizedQuery.includes('why less'))
  ) {
    matches.push({ item: VYAPAR_KNOWLEDGE_BY_ID.settlement_case_b, score: 10 });
  }

  // Precedence Rule 1: Explicit Case B reference or selected Case B elevates Case B over baseline.
  if (explicitCaseB && hasId('settlement_case_b')) {
    const entry = matches.find((m) => m.item.id === 'settlement_case_b');
    if (entry) entry.score += 6;
  }

  // Precedence Rule 2: Explicit "today's settlement" / "22 Dec" always beats Case B.
  if (explicitBaseline) {
    if (!hasId('settlement_baseline')) {
      matches.push({ item: VYAPAR_KNOWLEDGE_BY_ID.settlement_baseline, score: 14 });
    } else {
      const baseEntry = matches.find((m) => m.item.id === 'settlement_baseline');
      if (baseEntry) baseEntry.score += 10;
    }
  }

  let filtered = matches.filter((m) => {
    // Explicit Cyber Insurance / shop insurance beats generic "theft" or "digital"
    if (
      m.item.id === 'dukandar_suraksha' &&
      hasId('cyber_insurance') &&
      normalizedQuery.includes('cyber')
    ) {
      return false;
    }
    // Explicit "today's settlement" / "22 Dec" suppresses Case B unless user also explicitly referenced Case B.
    if (m.item.id === 'settlement_case_b' && explicitBaseline && !explicitCaseB) {
      return false;
    }
    // Explicit Case B settlement difference or selected Case B suppresses generic baseline settlement.
    if (m.item.id === 'settlement_baseline' && hasId('settlement_case_b') && !explicitBaseline) {
      return false;
    }
    // Explicit "pending payment" or Case A reference beats generic UPI/help
    if (
      (m.item.id === 'upi' || m.item.id === 'help_articles') &&
      hasId('transactions_case_a') &&
      (normalizedQuery.includes('pending') ||
        normalizedQuery.includes('unresolved') ||
        normalizedQuery.includes('150') ||
        normalizedQuery.includes('debited') ||
        normalizedQuery.includes('pay again') ||
        normalizedQuery.includes('payment status'))
    ) {
      return false;
    }
    // "Accept card payments" prefers card_acceptance over generic pos
    if (
      m.item.id === 'pos' &&
      hasId('card_acceptance') &&
      !normalizedQuery.includes('pos') &&
      !normalizedQuery.includes('mpos')
    ) {
      return false;
    }
    // "How do I raise a support request?" prefers service_requests over generic help_articles
    if (m.item.id === 'help_articles' && hasId('service_requests')) {
      return false;
    }
    // "Download my transaction report" prefers reports_downloads over generic transactions
    // UNLESS user explicitly asked about a pending/unresolved transaction or Case A reference.
    if (
      m.item.id === 'transactions_case_a' &&
      hasId('reports_downloads') &&
      !normalizedQuery.includes('pending') &&
      !normalizedQuery.includes('unresolved') &&
      !normalizedQuery.includes('150') &&
      !normalizedQuery.includes('upi-case-a-001')
    ) {
      return false;
    }
    // Explicit "Cyber Insurance" / "tell me about insurance" prefers cyber_insurance
    if (
      m.item.id === 'health_insurance' &&
      hasId('cyber_insurance') &&
      !normalizedQuery.includes('health') &&
      !normalizedQuery.includes('mediclaim')
    ) {
      return false;
    }
    // Explicit draft/status question on Draft screen beats generic service_requests
    if (
      m.item.id === 'service_requests' &&
      hasId('follow_through_status') &&
      (normalizedQuery.includes('awaiting') ||
        normalizedQuery.includes('submitted') ||
        normalizedQuery.includes('not submitted') ||
        normalizedQuery.includes('real support ticket'))
    ) {
      return false;
    }
    // Supplier payable question beats generic vendor_payments unless user asked to "pay"
    if (
      m.item.id === 'vendor_payments' &&
      hasId('supplier_payables') &&
      !normalizedQuery.includes('vendor')
    ) {
      return false;
    }
    // Explicit "What are my settlement deductions?" on Settlements / selected Case B maps to Case B
    if (
      caseBSelectedOrActive &&
      m.item.id === 'settlement_baseline' &&
      (normalizedQuery.includes('deduct') || normalizedQuery.includes('down')) &&
      !explicitBaseline
    ) {
      return false;
    }
    // Asking about Dukandar Suraksha should not simultaneously match generic Cyber Insurance via "insurance"
    if (
      m.item.id === 'cyber_insurance' &&
      hasId('dukandar_suraksha') &&
      (normalizedQuery.includes('dukandar') || normalizedQuery.includes('suraksha') || normalizedQuery.includes('shop')) &&
      !normalizedQuery.includes('cyber')
    ) {
      return false;
    }
    return true;
  });

  // Contextual screen fallback ONLY for deictic screen-bound phrasing
  if (filtered.length === 0) {
    if (
      (activeScreen === 'support_draft_case_a' ||
        activeScreen === 'support_draft_case_b') &&
      (normalizedQuery.includes('this draft') ||
        normalizedQuery.includes('included') ||
        normalizedQuery.includes('details') ||
        normalizedQuery.includes('summary'))
    ) {
      filtered = [{ item: VYAPAR_KNOWLEDGE_BY_ID.service_requests, score: 5 }];
    } else if (
      caseASelectedOrActive &&
      (normalizedQuery.includes('this payment') ||
        normalizedQuery.includes('status') ||
        normalizedQuery.includes('what should i do') ||
        normalizedQuery.includes('next step'))
    ) {
      filtered = [{ item: VYAPAR_KNOWLEDGE_BY_ID.transactions_case_a, score: 5 }];
    } else if (
      caseBSelectedOrActive &&
      (normalizedQuery.includes('deduct') ||
        normalizedQuery.includes('why less') ||
        normalizedQuery.includes('difference') ||
        normalizedQuery.includes('down') ||
        normalizedQuery.includes('pending'))
    ) {
      filtered = [{ item: VYAPAR_KNOWLEDGE_BY_ID.settlement_case_b, score: 5 }];
    }
  }

  // Short conversational follow-up resolution using previous user prompt
  if (
    filtered.length === 0 &&
    conversationHistory &&
    conversationHistory.length > 0 &&
    normalizedQuery.split(' ').length <= 6 &&
    /(what does it cover|cover|limits|limit|exclusions|cost|price|how much|more|tell me more|details|eligibility|claim|terms|period|duration|next step|how)/.test(
      normalizedQuery
    )
  ) {
    const previousUser = [...conversationHistory]
      .reverse()
      .find((m) => m.role === 'user');
    if (previousUser) {
      const prevNorm = normalizeQuery(previousUser.text);
      const prevMatches = detectIntents(prevNorm, activeScreen, undefined, selectedRecordId);
      if (prevMatches.length > 0) {
        return [prevMatches[0]];
      }
    }
  }

  filtered.sort((a, b) => b.score - a.score);
  return filtered;
}

/**
 * Step 3–7: Retrieve structured knowledge, enrich with live screen/record state,
 * enforce commercial suppression rules, and format merchant-facing response.
 */
function buildResponseForIntent(
  item: VyaparKnowledgeItem,
  normalizedQuery: string,
  activeScreen: ActiveScreenContextId,
  isPromoAllowed: boolean,
  connectedSupplierContext: ConfirmedSupplierContext | null
): ResolvedAnswer {
  const pausedSuffix =
    ' Proactive product prompts remain paused while an active issue or task is open.';

  switch (item.id) {
    case 'cyber_insurance': {
      const asksCover =
        normalizedQuery.includes('cover') ||
        normalizedQuery.includes('protect') ||
        normalizedQuery.includes('benefit') ||
        normalizedQuery.includes('malware') ||
        normalizedQuery.includes('limit') ||
        normalizedQuery.includes('sum insured') ||
        normalizedQuery.includes('exclusion') ||
        normalizedQuery.includes('claim');

      const text = asksCover
        ? `${CYBER_INSURANCE_RECOMMENDATION.title} (${CYBER_INSURANCE_RECOMMENDATION.observedDescription}) is based on publicly described HDFC ERGO Cyber Sachet protection. Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording.`
        : `${CYBER_INSURANCE_RECOMMENDATION.title} is an optional business-protection cover listed under Grow your business: "${CYBER_INSURANCE_RECOMMENDATION.observedDescription}" Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording.`;

      return {
        text: isPromoAllowed ? text : `${text}${pausedSuffix}`,
        bullets: [
          'Unauthorised digital transactions & identity theft',
          'Malware-related data restoration, decontamination & hardware replacement',
          'Online shopping/sales risks & multiple-device cover (subject to selected plan)',
          'Published highlights: plans from ₹2/day · 1-year period · ₹10,000 to ₹5 crore range · zero deductibles',
        ],
        externalLink: {
          label: 'HDFC ERGO Cyber Sachet product information',
          href: HDFC_ERGO_CYBER_SACHET_URL,
        },
        recommendationCard: isPromoAllowed
          ? {
              label: 'Optional cover',
              title: 'Cyber Insurance',
              whyRelevant:
                'No payment or settlement issues are currently open on your account.',
              outcome:
                'Open the 6-step cover exploration walkthrough — no payment or live submission.',
              ctaLabel: 'Explore cover',
              actionId: 'open_cyber_insurance',
            }
          : undefined,
      };
    }

    case 'dukandar_suraksha': {
      const text =
        'Dukandar Suraksha Shop Insurance covers physical retail-shop protection concepts such as fire and theft (BizView references a @ ₹16/day banner, *T&C Apply). Full policy wording, sum insured, exclusions, and an application flow are not available here yet. This is separate from Cyber Insurance, which focuses on digital theft.';
      return {
        text: isPromoAllowed ? text : `${text}${pausedSuffix}`,
        bullets: [
          'Physical shop risks: fire and theft protection concept (@ ₹16/day banner, *T&C Apply)',
          'Full product terms and dedicated enrolment journey are not available yet.',
        ],
      };
    }

    case 'health_insurance':
      return {
        text: 'Health Insurance plans, pricing, and enrolment are not currently loaded here. No quote or eligibility check is available.',
        bullets: [
          'Protection option currently available to explore: Cyber Insurance under Grow your business.',
        ],
      };

    case 'pos':
      return {
        text: isPromoAllowed
          ? 'POS and mPOS devices let you accept debit, credit, and contactless card payments alongside QR. Pricing, MDR fees, and device availability are not loaded here, and this does not assume whether you already have a POS device.'
          : `POS and mPOS devices let you accept card and contactless payments alongside QR. Pricing and eligibility are unavailable here.${pausedSuffix}`,
      };

    case 'card_acceptance':
      return {
        text: isPromoAllowed
          ? 'Card payments (debit, credit, and contactless) are accepted through a POS or mPOS terminal alongside QR. Exact terminal fees and settlement terms are not available here.'
          : `Card payments (debit, credit, and contactless) are accepted through a POS or mPOS terminal alongside QR. Exact fees and eligibility are unavailable here.${pausedSuffix}`,
      };

    case 'soundbox':
      return {
        text: isPromoAllowed
          ? 'Soundbox provides spoken audio payment alerts for incoming UPI collections during busy store hours. Pricing, ordering, and device status are not available here.'
          : `Soundbox provides instant spoken audio confirmation for UPI payments. Pricing and availability are not available here.${pausedSuffix}`,
      };

    case 'sms_pay':
      return {
        text: isPromoAllowed
          ? 'SMS Pay / payment links let customers pay digitally remotely without scanning an in-store QR. Link creation, charges, and activation status are not available here.'
          : `SMS Pay / payment links help collect digital payments remotely without a counter QR scan. Link creation is unavailable here.${pausedSuffix}`,
      };

    case 'upi':
      return {
        text: 'UPI lets customers pay directly into your linked settlement account by scanning your QR. In the Shree Enterprises daily closing summary, UPI collections are ₹31,400 (separate from the 22 Dec daily sales total).',
        actions: [{ id: 'open_help_landing', label: 'Open Help & Support', variant: 'secondary' }],
      };

    case 'qr':
      return {
        text: 'QR standees let customers scan and pay via any UPI app. Physical QR ordering is not completed here.',
        actions: [{ id: 'open_help_landing', label: 'Open Help & Support', variant: 'secondary' }],
      };

    case 'dukandar_overdraft':
      return {
        text: isPromoAllowed
          ? 'Dukandar Overdraft is a working-capital concept for merchant businesses. Interest rates, credit limits, repayment terms, and eligibility criteria are not available here — no credit check or pre-approval has been run.'
          : `Dukandar Overdraft is a working-capital concept; rates, limits, and eligibility are not available here.${pausedSuffix}`,
      };

    case 'business_loans':
      return {
        text: isPromoAllowed
          ? 'Business financing options such as merchant loans or Dukandar Overdraft depend on separate bank assessment. Loan rates, limits, and applications are not available here yet.'
          : `Business loan offers, rates, and applications are not available here yet.${pausedSuffix}`,
      };

    case 'credit_cards':
      return {
        text: isPromoAllowed
          ? 'Business Credit Card helps separate business expenses. Card fees, limits, and eligibility details are not available here yet.'
          : `Business Credit Card terms, limits, and eligibility are not available here yet.${pausedSuffix}`,
      };

    case 'vendor_payments':
      return {
        text: connectedSupplierContext
          ? `Vendor Payments can track your confirmed payable: ${connectedSupplierContext.amountFormatted} to ${connectedSupplierContext.supplierName}, due ${connectedSupplierContext.dueDate}. Outward payouts cannot be initiated here yet.`
          : 'Vendor Payments helps organise confirmed supplier payables alongside daily closing. Outward payouts cannot be initiated here yet — add a bill under Daily Closing → Connected business context first.',
        actions: [
          {
            id: 'open_connected_context',
            label: connectedSupplierContext ? 'Review supplier details' : 'Open Connected context',
            variant: 'primary',
          },
        ],
      };

    case 'supplier_payables':
      if (connectedSupplierContext) {
        return {
          text: `Based on your confirmed ${connectedSupplierContext.sourceLabel.toLowerCase()}, you have ${connectedSupplierContext.amountFormatted} payable to ${connectedSupplierContext.supplierName}, due ${connectedSupplierContext.dueDate}. No payment has been initiated here, and this is tracked separately from daily collections.`,
          bullets: [
            `Supplier: ${connectedSupplierContext.supplierName}`,
            `Amount payable: ${connectedSupplierContext.amountFormatted}`,
            `Due date: ${connectedSupplierContext.dueDate}`,
            `Source: ${connectedSupplierContext.sourceLabel}`,
          ],
          actions: [
            {
              id: 'open_connected_context',
              label: 'Review supplier details',
              variant: 'primary',
            },
          ],
        };
      }
      return {
        text: 'No supplier payable is confirmed yet. Add a supplier bill or Khatabook export under Daily Closing → Connected business context to track upcoming dues here.',
        actions: [
          {
            id: 'open_connected_context',
            label: 'Add supplier bill',
            variant: 'primary',
          },
        ],
      };

    case 'connected_context':
      return {
        text: 'Connected business context lets you add a supplier bill (PDF/image) or Khatabook export (PDF/Excel) to review supplier dues alongside your daily closing summary. Live accounting sync isn’t connected here yet.',
        actions: [
          {
            id: 'open_connected_context',
            label: 'Open Connected context',
            variant: 'primary',
          },
        ],
      };

    case 'reports_downloads': {
      const isCustom = normalizedQuery.includes('custom');
      const isContents =
        normalizedQuery.includes('what information') ||
        normalizedQuery.includes('contain') ||
        normalizedQuery.includes('columns');
      const text = isCustom
        ? 'Custom date-range reports aren’t available here yet. You can download a sample transaction CSV directly or view the Reports guide.'
        : isContents
          ? 'The sample CSV includes dataset label, record type, reference, date, time, outlet/source, payment mode, amount, status, and notes. It contains sample data only and is not an official bank statement.'
          : 'You can download a sample transaction report CSV directly here (not an official bank statement). For manual navigation, follow these five steps:';
      return {
        text,
        bullets: isCustom || isContents ? undefined : REPORT_DOWNLOAD_STEPS,
        recommendationCard: DIRECT_REPORT_CARD,
        actions:
          activeScreen === 'help_reports'
            ? undefined
            : [{ id: 'open_help_reports', label: 'Open Reports guide', variant: 'secondary' }],
      };
    }

    case 'transactions_case_a':
      return {
        text: `For ${CASE_A_TRANSACTION.reference} (${CASE_A_TRANSACTION.amountFormatted} UPI, Main Store, 24 Dec 2026 at 2:12 PM), customer debit is recorded, but final acquirer confirmation has not matched and settlement credit isn’t confirmed. Check this status before asking the customer to pay again.`,
        bullets: [
          '1. Payment initiated — Recorded',
          '2. Customer debit — Recorded',
          '3. Final acquirer confirmation — Not matched',
          '4. Merchant settlement credit — Pending confirmation',
        ],
        actions:
          activeScreen === 'support_draft_case_a'
            ? [{ id: 'inspect_case_a', label: 'Return to transaction', variant: 'primary' }]
            : [
                { id: 'inspect_case_a', label: 'View payment status', variant: 'primary' },
                {
                  id: 'open_support_draft_case_a',
                  label: 'Prepare support request',
                  variant: 'secondary',
                },
              ],
      };

    case 'settlement_case_b':
      return {
        text: `For settlement ${CASE_B_SETTLEMENT.reference} (24 Dec 2026), ₹16,560 reached your bank account — ₹122 below the expected ₹16,682 net settlement. Only ₹118 in processing charges and GST is verified; the reason for the remaining ₹122 isn’t confirmed yet.`,
        bullets: [
          '₹16,800 − ₹118 = ₹16,682 expected net (₹100 processing + ₹18 GST)',
          '₹16,800 − ₹16,560 = ₹240 gross-to-credit difference',
          '₹240 − ₹118 = ₹122 still unmatched',
        ],
        actions:
          activeScreen === 'support_draft_case_b'
            ? [{ id: 'inspect_case_b', label: 'Return to settlement', variant: 'primary' }]
            : [
                { id: 'inspect_case_b', label: 'Review settlement', variant: 'primary' },
                {
                  id: 'open_support_draft_case_b',
                  label: 'Prepare support request',
                  variant: 'secondary',
                },
              ],
      };

    case 'settlement_baseline':
      return {
        text: `All ${BIZVIEW_BASELINE.totalSalesFormatted} from today's ${BIZVIEW_BASELINE.transactionCount} transactions (${BIZVIEW_BASELINE.dateFull}) are settled, with ${BIZVIEW_BASELINE.deductionsPlainFormatted} in deductions and ${BIZVIEW_BASELINE.pendingSettlementFormatted} pending.`,
        recommendationCard: DIRECT_REPORT_CARD,
      };

    case 'daily_collections':
      return {
        text: `Today's sales (${BIZVIEW_BASELINE.dateFull}) are ${BIZVIEW_BASELINE.totalSalesShortFormatted} across ${BIZVIEW_BASELINE.transactionCount} transactions — ${BIZVIEW_BASELINE.salesVarianceAmountFormatted} below yesterday's ${BIZVIEW_BASELINE.yesterdaySalesFormatted} (about 21% lower). Separately, the Shree Enterprises daily closing summary shows ₹48,200 (UPI ₹31,400 | Card ₹16,800).`,
        bullets: [
          `BizView today: ${BIZVIEW_BASELINE.totalSalesShortFormatted} (${BIZVIEW_BASELINE.transactionCount} transactions)`,
          `Yesterday: ${BIZVIEW_BASELINE.yesterdaySalesFormatted} (${BIZVIEW_BASELINE.salesVarianceAmountFormatted}, ≈ -21%)`,
          'Daily closing summary (separate): ₹48,200 (UPI ₹31,400 | Card ₹16,800)',
        ],
        recommendationCard: DIRECT_REPORT_CARD,
      };

    case 'service_requests': {
      const asksAboutCurrentDraft =
        normalizedQuery.includes('this draft') ||
        normalizedQuery.includes('included') ||
        normalizedQuery.includes('prefilled') ||
        normalizedQuery.includes('details');
      if (activeScreen === 'support_draft_case_a' && asksAboutCurrentDraft) {
        return {
          text: `This draft already carries the details for ${CASE_A_TRANSACTION.reference}. No ticket has been submitted yet — review before continuing.`,
          bullets: [
            `${CASE_A_TRANSACTION.reference} · ₹150 ${CASE_A_TRANSACTION.mode} (${CASE_A_TRANSACTION.outlet})`,
            `${CASE_A_TRANSACTION.date}, ${CASE_A_TRANSACTION.time}`,
            'Debit recorded; final acquirer match and settlement credit pending',
          ],
        };
      }
      if (activeScreen === 'support_draft_case_b' && asksAboutCurrentDraft) {
        return {
          text: `This draft already carries the settlement details for ${CASE_B_SETTLEMENT.reference}. No ticket has been submitted yet.`,
          bullets: [
            `Gross eligible sales: ${CASE_B_SETTLEMENT.grossEligibleSalesFormatted}`,
            `Verified deductions: ${CASE_B_SETTLEMENT.verifiedDeductionsFormatted}`,
            `Expected net: ${CASE_B_SETTLEMENT.expectedNetSettlementFormatted} · Bank credit: ${CASE_B_SETTLEMENT.bankCreditReceivedFormatted}`,
            `Unmatched amount: ${CASE_B_SETTLEMENT.unmatchedAmountFormatted}`,
          ],
        };
      }
      return {
        text: 'To raise a support request, open the relevant Transaction or Settlement record and select Prepare support request so reference details carry forward automatically. Saved requests are not submitted to HDFC Bank yet, and no ticket ID is created.',
        actions: [
          {
            id: 'open_support_draft_case_a',
            label: 'Request for ₹150 UPI',
            variant: 'primary',
          },
          {
            id: 'open_support_draft_case_b',
            label: 'Request for settlement',
            variant: 'secondary',
          },
        ],
      };
    }

    case 'help_articles':
      return {
        text: 'Help & Support covers six areas: Profile, Payments, Settlements, Reports, PoS/mPOS Device, and Soundbox & QR. Full instructions and direct CSV download are available under Reports.',
        actions: [
          { id: 'open_help_reports', label: 'Open Reports guide', variant: 'primary' },
          { id: 'open_help_landing', label: 'Open Help & Support', variant: 'secondary' },
        ],
      };

    case 'follow_through_status': {
      const refNote =
        activeScreen === 'support_draft_case_a'
          ? ` for ${CASE_A_TRANSACTION.reference}`
          : activeScreen === 'support_draft_case_b'
            ? ` for ${CASE_B_SETTLEMENT.reference}`
            : '';
      return {
        text: `No ticket has been submitted to HDFC Bank${refNote}. Saved requests stay under Help & Support → VIEW TICKETS for review — no bank ticket ID was created and bank verification has not started.`,
      };
    }

    case 'out_of_scope_forecast':
    case 'out_of_scope_peak_hour':
    case 'out_of_scope_staff':
    case 'out_of_scope_outlets':
      return {
        text: item.supportedFacts[0],
        actions:
          item.id === 'out_of_scope_staff'
            ? [{ id: 'open_help_landing', label: 'Open Help & Support', variant: 'secondary' }]
            : undefined,
      };
  }
}

/**
 * Central global Ask Vyapar intent & Advice Centre pipeline.
 * Used identically by BOTH preset prompts and free-text typed questions.
 */
export function resolveAskVyaparQuery(
  rawQuery: string,
  _activeTab: NavTabId,
  activeScreen: ActiveScreenContextId,
  crossSellDecision?: CrossSellDecision,
  connectedSupplierContext?: ConfirmedSupplierContext | null,
  _activePersonaLabel?: string,
  conversationHistory?: readonly AskVyaparMessage[],
  selectedRecordId?: 'case_a' | 'case_b' | null,
  language: LanguageCode = 'en'
): ResolvedAnswer {
  const normalized = normalizeQuery(rawQuery);
  if (language !== 'en') {
    const tr = TRANSLATIONS[language].askVyapar;
    if (!normalized) {
      return { text: tr.replies.defaultNote };
    }
    const q = normalized;
    if (q.includes('pending') || q.includes('150') || q.includes('upi-case-a-001')) {
      return {
        text: `${tr.replies.pendingTitle}\n${tr.replies.pendingBody}`,
        actions: [{ id: 'inspect_case_a', label: TRANSLATIONS[language].common.viewDetails, variant: 'primary' }],
      };
    }
    if (q.includes('settlement') || q.includes('122') || q.includes('mismatch') || q.includes('st-241224-018')) {
      return {
        text: `${tr.replies.settlementTitle}\n${tr.replies.settlementBody}`,
        actions: [{ id: 'inspect_case_b', label: TRANSLATIONS[language].common.viewDetails, variant: 'primary' }],
      };
    }
    if (q.includes('yesterday') || q.includes('compare')) {
      return { text: `${tr.replies.compareTitle}\n${tr.replies.compareBody}` };
    }
    if (q.includes('fraud') || q.includes('cyber') || q.includes('insurance')) {
      return { text: `${tr.replies.fraudTitle}\n${tr.replies.fraudBody}` };
    }
    if (q.includes('report') || q.includes('download') || q.includes('csv')) {
      return {
        text: `${tr.replies.reportTitle}\n${tr.replies.reportBody}`,
        actions: [{ id: 'download_transaction_report_csv', label: TRANSLATIONS[language].common.csvReady, variant: 'primary' }],
      };
    }
    if (q.includes('sale') || q.includes('collection') || q.includes('today')) {
      return { text: `${tr.replies.collectionsTitle}\n${tr.replies.collectionsBody}` };
    }
    return { text: tr.replies.defaultNote };
  }

  if (!normalized) {
    return {
      text: 'Ask about sales, settlements, the ₹150 UPI payment, downloading a report, POS, Soundbox, SMS Pay, overdraft, supplier dues, or Cyber Insurance.',
    };
  }

  const isResolutionScreen =
    activeScreen === 'transaction' ||
    activeScreen === 'settlements' ||
    activeScreen === 'support_draft_case_a' ||
    activeScreen === 'support_draft_case_b' ||
    activeScreen === 'help_landing' ||
    activeScreen === 'help_reports' ||
    selectedRecordId === 'case_a' ||
    selectedRecordId === 'case_b';
  const isPromoAllowed = Boolean(crossSellDecision?.allowed) && !isResolutionScreen;

  // Step 1–2: Global intent detection with 4-tier context precedence
  const matches = detectIntents(
    normalized,
    activeScreen,
    conversationHistory,
    selectedRecordId
  );

  // Step 7 fallback: brief clarification, never dump unrelated screen info
  if (matches.length === 0) {
    return {
      text: 'Could you clarify which topic you mean — for example, Cyber Insurance, Dukandar Suraksha, POS/Soundbox/SMS Pay, Dukandar Overdraft, downloading a report, your ₹150 pending UPI payment, the ₹122 settlement difference, or supplier payables?',
    };
  }

  // Single confident intent (unless the query explicitly joins two topics)
  const hasConjunction = /\b(and|also|plus|as well as)\b|[&+]/.test(rawQuery.toLowerCase());
  const isMixedTopic =
    matches.length >= 2 &&
    matches[1].item.id !== matches[0].item.id &&
    ((hasConjunction && matches[1].score >= 3) ||
      matches[0].score < matches[1].score + 3);

  if (!isMixedTopic) {
    return buildResponseForIntent(
      matches[0].item,
      normalized,
      activeScreen,
      isPromoAllowed,
      connectedSupplierContext ?? null
    );
  }

  // Mixed-topic query handling:
  // If ANY matched intent is an unresolved payment/settlement/support issue:
  //   1) Answer BOTH topics clearly, with the unresolved issue FIRST.
  //   2) Suppress ALL proactive commercial recommendation cards.
  //   3) Prioritise the unresolved issue's next action.
  const firstCandidate = matches[0];
  const secondCandidate = matches[1];
  const firstIsIssue = UNRESOLVED_ISSUE_INTENTS.has(firstCandidate.item.id);
  const secondIsIssue = UNRESOLVED_ISSUE_INTENTS.has(secondCandidate.item.id);
  const hasUnresolvedIssueInQuery = firstIsIssue || secondIsIssue;

  const topTwo =
    !firstIsIssue && secondIsIssue
      ? [secondCandidate, firstCandidate]
      : [firstCandidate, secondCandidate];

  const effectivePromoAllowed = hasUnresolvedIssueInQuery ? false : isPromoAllowed;

  const first = buildResponseForIntent(
    topTwo[0].item,
    normalized,
    activeScreen,
    effectivePromoAllowed,
    connectedSupplierContext ?? null
  );
  const second = buildResponseForIntent(
    topTwo[1].item,
    normalized,
    activeScreen,
    effectivePromoAllowed,
    connectedSupplierContext ?? null
  );

  // Never show commercial CTA alongside an unresolved issue.
  // When no unresolved issue is present, prefer operational direct action card (CSV report) over commercial cards.
  const chosenCard = hasUnresolvedIssueInQuery
    ? first.recommendationCard?.actionId === 'download_transaction_report_csv'
      ? first.recommendationCard
      : second.recommendationCard?.actionId === 'download_transaction_report_csv'
        ? second.recommendationCard
        : undefined
    : first.recommendationCard?.actionId === 'download_transaction_report_csv'
      ? first.recommendationCard
      : second.recommendationCard?.actionId === 'download_transaction_report_csv'
        ? second.recommendationCard
        : first.recommendationCard ?? second.recommendationCard;

  const combinedActions: AskVyaparAction[] = [];
  for (const act of [...(first.actions ?? []), ...(second.actions ?? [])]) {
    if (!combinedActions.some((existing) => existing.id === act.id) && combinedActions.length < 2) {
      combinedActions.push(act);
    }
  }

  return {
    text: `${topTwo[0].item.topic}: ${first.text}\n\n${topTwo[1].item.topic}: ${second.text}`,
    recommendationCard: chosenCard,
    actions: combinedActions.length > 0 ? combinedActions : undefined,
    externalLink: first.externalLink ?? second.externalLink,
  };
}
