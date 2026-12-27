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
import {
  TRANSLATIONS,
  TRANSLATION_EXTENSIONS,
  formatTemplate,
  type LanguageCode,
} from '../i18n';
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

export function getLocalizedScreenLabel(
  screenId: ActiveScreenContextId,
  language: LanguageCode = 'en'
): string {
  return TRANSLATION_EXTENSIONS[language].notices.screenLabels[screenId] ?? SCREEN_LABELS[screenId];
}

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
  // Pending / UPI Case A
  [
    /बकाया|लंबित|पेंडिंग|बाकी|रुका|अटक|বাঁকী|বাকি|অমীমাংসিত|બાકી|અટક્યું|நிலுவை|பொருந்தவில்லை|ಬಾಕಿ|ಬಂದಿಲ್ಲ|ബാക്കി|കുടിശ്ശിക|प्रलंबित|ਬਾਕੀ|ਬਕਾਇਆ|mera pending|mera payment|mera paisa|payment atka|paise nahi aaye/gi,
    ' pending payment ',
  ],
  // Settlement / discrepancy / Case B
  [
    /निपटान|सेटलमेंट|अंतर|कम आया|कम मिला|செட்டில்மென்ட்|தீர்வு|வேறுபாடு|ಇತ್ಯರ್ಥ|ವ್ಯತ್ಯಾಸ|സെറ്റിൽമെന്റ്|വ്യത്യാസം|ਸੈਟਲਮੈਂਟ|ਅੰਤਰ|સેટલમેન્ટ|તફાવત|সেটেলমেন্ট|নিষ্পত্তি|পার্থক্য|kam mila|kam aaya|hisab/gi,
    ' settlement mismatch ',
  ],
  // Collections / sales / today
  [
    /बिक्री|वसूली|कलेक्शन|कमाई|आज|ਕੁਲ ਵਿਕਰੀ|ਵਿਕਰੀ|ਵਸੂਲੀ|ਅੱਜ|விற்பனை|வசூல்|இன்று|ಮಾರಾಟ|ಸಂಗ್ರಹ|ಇಂದು|വിൽപ്പന|ശേഖരം|ഇന്ന്|বিক্রি|আদায়|আজ|વેચાણ|વસૂલાત|આજ|विक्री|संकलन|aaj ka sale|aaj ki bikri/gi,
    ' today sales collections ',
  ],
  // Compare yesterday
  [
    /कल|तुलना|গতকাল|তুলনা|ગઈકાલ|સરખામણી|நேற்று|ஒப்பீடு|ನಿನ್ನೆ|ಹೋಲಿಕೆ|ഇന്നലെ|താരതമ്യം|ਕੱਲ੍ਹ|ਤੁਲਨਾ|काल|kal se|tulna/gi,
    ' yesterday compare ',
  ],
  // Cyber insurance / fraud
  [
    /धोखाधड़ी|फ्रॉड|साइबर|डिजिटल चोरी|साइबर बीमा|மோசடி|சைபர்|காப்பீடு|ವಂಚನೆ|ಸೈಬರ್|ವಿಮೆ|തട്ടിപ്പ്|സൈബർ|ഇൻഷുറൻസ്|ਧੋਖਾਧੜੀ|ਸਾਈਬਰ|ਬੀਮਾ|છેતરપિંડી|સાયબર|વીમો|জালিয়াতি|সাইবার|বীমা|फसवणूक|सायबर|विमा/gi,
    ' cyber insurance fraud ',
  ],
  // Dukandar Suraksha / shop insurance
  [
    /दुकानदार सुरक्षा|दुकान बीमा|आग|चोरी|দোকানদার সুরক্ষা|দোকান বীমা|દુકાનદાર સુરક્ષા|દુકાન વીમો|துகான்தார் சுரக்ஷா|கடை காப்பீடு|ದುಕಾನ್ದಾರ್ ಸುರಕ್ಷಾ|ಅಂಗಡಿ ವಿಮೆ|ദുകാൻദാർ സുരക്ഷ|കട ഇൻഷുറൻസ്|ਦੁਕਾਨਦਾਰ ਸੁਰੱਖਿਆ|ਦੁਕਾਨ ਬੀਮਾ|dukan bima|shop bima/gi,
    ' dukandar suraksha shop insurance ',
  ],
  // Health insurance
  [
    /स्वास्थ्य बीमा|मेडिक्लेम|हेल्थ|স্বাস্থ্য বীমা|આરોગ્ય વીમો|மருத்துவக் காப்பீடு|ಆರೋಗ್ಯ ವಿಮೆ|ആരോഗ്യ ഇൻഷുറൻസ്|ਸਿਹਤ ਬੀਮਾ|आरोग्य विमा|sehat bima/gi,
    ' health insurance ',
  ],
  // Soundbox
  [
    /साउंडबॉक्स|साउंड बॉक्स|आवाज|সাউন্ডবক্স|સાઉન્ડબોક્સ|சவுண்ட்பாக்ஸ்|ಸೌಂಡ್‌ಬಾಕ್ಸ್|സൗണ്ട്ബോക്സ്|ਸਾਊਂਡਬਾਕਸ|बोलने वाला बॉक्स/gi,
    ' soundbox ',
  ],
  // POS / card machine / card acceptance
  [
    /कार्ड मशीन|कार्ड भुगतान|पीओएस|মেশিন|কার্ড|કાર્ડ મશીન|કાર્ડ|கார்டு|ಕಾರ್ಡ್|കാർഡ്|ਕਾਰਡ|मशीन|card lena/gi,
    ' pos card payment ',
  ],
  // SMS Pay / payment links
  [
    /भुगतान लिंक|एसएमएस पे|লিঙ্ক|લિંક|இணைப்பு|ಲಿಂಕ್|ലിങ്ക്|ਲਿੰਕ|लिंक|payment link/gi,
    ' sms pay payment link ',
  ],
  // QR code
  [
    /क्यूआर|কিউআর|ક્યુઆર|கியூஆர்|ಕ್ಯೂಆರ್|ക്യുആർ|ਕਿਊਆਰ/gi,
    ' qr ',
  ],
  // Overdraft / Dukandar Overdraft
  [
    /ओवरड्राफ्ट|ओडी|ওভারড্রাফ্ট|ઓવરડ્રાફ્ટ|ஓவர் டிராஃப்ட்|ಓವರ್‌ಡ್ರಾಫ್ಟ್|ഓവർഡ്രാഫ്റ്റ്|ਓਵਰਡਰਾਫਟ|ओव्हरड्राफ्ट|od limit/gi,
    ' dukandar overdraft ',
  ],
  // Business loans
  [
    /ऋण|लोन|कर्ज|ঋণ|લોન|கடன்|ಸಾಲ|വായ്പ|ਕਰਜ਼ਾ|कर्ज|vyapar loan/gi,
    ' business loan ',
  ],
  // Credit card
  [
    /क्रेडिट कार्ड|ক্রেডিট কার্ড|ક્રેડિટ કાર્ડ|கடன் அட்டை|ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್|ക്രെഡിറ്റ് കാർഡ്|ਕ੍ਰੈਡਿਟ ਕਾਰਡ|क्रेडिट कार्ड/gi,
    ' business credit card ',
  ],
  // Vendor payments / supplier payables
  [
    /आपूर्तिकर्ता|सप्लायर|वेंडर|डिस्ट्रीब्यूटर|सरবরাহকারী|ভেন্ডর|સપ્લાયર|વેન્ડર|விநியோகஸ்தர்|ವಿತರಕ|ಸರಬರಾಜುದಾರ|സപ്ലയർ|വെൻഡർ|ਸਪਲਾਇਰ|ਵੈਂਡਰ|पुरवठादार|व्हेंडर|bill due/gi,
    ' vendor supplier payable ',
  ],
  // Connected context / Khatabook
  [
    /खाताबुक|अकाउंटिंग|খাতাবুক|ખાતાબુક|காதாபுக்|ಖಾತಾಬುಕ್|ഖാതാബുക്ക്|ਖਾਤਾਬੁੱਕ|खातेबुक/gi,
    ' connected context khatabook ',
  ],
  // Reports / CSV / download / custom report
  [
    /रिपोर्ट|डाउनलोड|अहवाल|அறிக்கை|பதிவிறக்கம்|ವರದಿ|ಡೌನ್‌ಲೋಡ್|റിപ്പോർട്ട്|ഡൗൺലോഡ്|ਰਿਪੋਰਟ|ਡਾਊਨਲੋਡ|રિપોર્ટ|ડાઉનલોડ|রিপোর্ট|ডাউনলোড/gi,
    ' download transaction report ',
  ],
  // Custom report qualifier
  [
    /कस्टम|কাস্টম|કસ્ટમ|தனிப்பயன்|ಕಸ್ಟಮ್|കസ്റ്റം|ਕਸਟਮ|तारीख/gi,
    ' custom ',
  ],
  // Support request / ticket / complaint
  [
    /सहायता|शिकायत|टिकट|अनुरोध|সহায়তা|অভিযোগ|টিকিট|સપોર્ટ|ફરિયાદ|ટિકિટ|உதவி|புகார்|டிக்கெட்|ಸಹಾಯ|ದೂರು|ಟಿಕೆಟ್|സഹായം|പരാതി|ടിക്കറ്റ്|ਸਹਾਇਤਾ|ਸ਼ਿਕਾਇਤ|ਟਿਕਟ|मदत|तक्रार|madad|shikayat/gi,
    ' support request ticket ',
  ],
  // Help
  [
    /मदद|सहायता केंद्र|সাহায্য|મદદ|வழிகாட்டி|ಮಾರ್ಗದರ್ಶಿ|സഹായ കേന്ദ്രം|ਮਦਦ|सहाय्य/gi,
    ' help ',
  ],
  // Out-of-scope: forecast, peak hour, staff, outlets
  [
    /पूर्वानुमान|भविष्य|পূর্বাভাস|અનુમાન|கணிப்பு|ಮುನ್ನೋಟ|പ്രവചനം|ਅੰਦਾਜ਼ਾ|अंदाज/gi,
    ' forecast ',
  ],
  [
    /पीक|भीड़|ব্যস্ত|પીક|நெரிசல்|ಗರಿಷ್ಠ|തിരക്കുള്ള|ਭੀੜ|गर्दी/gi,
    ' peak hour ',
  ],
  [
    /स्टाफ|कर्मचारी|কর্মী|સ્ટાફ|ஊழியர்|ಸಿಬ್ಬಂದಿ|ജീവനക്കാർ|ਸਟਾਫ|कर्मचारी/gi,
    ' staff ',
  ],
  [
    /आउटलेट|शाखा|ব్రాंच|আউটলেট|આઉટલેટ|கிளை|ಔಟ್‌ಲೆಟ್|ഔട്ട്‌ലെറ്റ്|ਆਊਟਲੇਟ|ब्रांच/gi,
    ' outlets ',
  ],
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
    return {
      screenId: activeScreen,
      tabId: activeTab,
      screenLabel: getLocalizedScreenLabel(activeScreen, language),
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
  connectedSupplierContext: ConfirmedSupplierContext | null,
  language: LanguageCode = 'en'
): ResolvedAnswer {
  const engine = TRANSLATION_EXTENSIONS[language].askEngine;
  const pausedSuffix = engine.pausedSuffix;
  const entry = engine.intents[item.id];
  const directReportCard: AdviceRecommendationCard = {
    label: engine.directReportCard.label,
    title: engine.directReportCard.title,
    whyRelevant: engine.directReportCard.whyRelevant,
    outcome: engine.directReportCard.outcome,
    ctaLabel: engine.directReportCard.ctaLabel,
    actionId: 'download_transaction_report_csv',
  };

  if (language === 'en') {
    // Preserve full English dynamic richness via engine dictionary where identical
  }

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

      const baseText =
        asksCover && entry.altText
          ? entry.altText
          : language === 'en'
            ? asksCover
              ? `${CYBER_INSURANCE_RECOMMENDATION.title} (${CYBER_INSURANCE_RECOMMENDATION.observedDescription}) is based on publicly described HDFC ERGO Cyber Sachet protection. Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording.`
              : entry.text
            : entry.text;

      return {
        text: isPromoAllowed ? baseText : `${baseText}${pausedSuffix}`,
        bullets: entry.bullets,
        externalLink: {
          label: engine.cyberExternalLinkLabel,
          href: HDFC_ERGO_CYBER_SACHET_URL,
        },
        recommendationCard: isPromoAllowed
          ? {
              label: engine.cyberCard.label,
              title: engine.cyberCard.title,
              whyRelevant: engine.cyberCard.whyRelevant,
              outcome: engine.cyberCard.outcome,
              ctaLabel: engine.cyberCard.ctaLabel,
              actionId: 'open_cyber_insurance',
            }
          : undefined,
      };
    }

    case 'dukandar_suraksha':
      return {
        text: isPromoAllowed ? entry.text : `${entry.text}${pausedSuffix}`,
        bullets: entry.bullets,
      };

    case 'health_insurance':
      return {
        text: entry.text,
        bullets: entry.bullets,
      };

    case 'pos':
    case 'card_acceptance':
    case 'soundbox':
    case 'sms_pay':
    case 'dukandar_overdraft':
    case 'business_loans':
    case 'credit_cards':
      return {
        text: isPromoAllowed ? entry.text : `${entry.text}${pausedSuffix}`,
      };

    case 'upi':
    case 'qr':
      return {
        text: entry.text,
        actions: [{ id: 'open_help_landing', label: engine.actions.openHelpLanding, variant: 'secondary' }],
      };

    case 'vendor_payments':
      return {
        text: connectedSupplierContext
          ? formatTemplate(engine.dynamic.vendorWithContext, {
              amount: connectedSupplierContext.amountFormatted,
              supplier: connectedSupplierContext.supplierName,
              dueDate: connectedSupplierContext.dueDate,
            })
          : engine.dynamic.vendorWithoutContext,
        actions: [
          {
            id: 'open_connected_context',
            label: connectedSupplierContext
              ? engine.actions.reviewSupplierDetails
              : engine.actions.openConnectedContext,
            variant: 'primary',
          },
        ],
      };

    case 'supplier_payables':
      if (connectedSupplierContext) {
        return {
          text: formatTemplate(engine.dynamic.supplierWithContext, {
            source: connectedSupplierContext.sourceLabel.toLowerCase(),
            amount: connectedSupplierContext.amountFormatted,
            supplier: connectedSupplierContext.supplierName,
            dueDate: connectedSupplierContext.dueDate,
          }),
          bullets: [
            formatTemplate(engine.dynamic.supplierBullets.supplier, {
              supplier: connectedSupplierContext.supplierName,
            }),
            formatTemplate(engine.dynamic.supplierBullets.amount, {
              amount: connectedSupplierContext.amountFormatted,
            }),
            formatTemplate(engine.dynamic.supplierBullets.dueDate, {
              dueDate: connectedSupplierContext.dueDate,
            }),
            formatTemplate(engine.dynamic.supplierBullets.source, {
              source: connectedSupplierContext.sourceLabel,
            }),
          ],
          actions: [
            {
              id: 'open_connected_context',
              label: engine.actions.reviewSupplierDetails,
              variant: 'primary',
            },
          ],
        };
      }
      return {
        text: entry.text,
        actions: [
          {
            id: 'open_connected_context',
            label: engine.actions.addSupplierBill,
            variant: 'primary',
          },
        ],
      };

    case 'connected_context':
      return {
        text: entry.text,
        actions: [
          {
            id: 'open_connected_context',
            label: engine.actions.openConnectedContext,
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
        ? engine.dynamic.reportCustom
        : isContents
          ? engine.dynamic.reportContents
          : entry.text;
      return {
        text,
        bullets: isCustom || isContents ? undefined : language === 'en' ? REPORT_DOWNLOAD_STEPS : engine.reportSteps,
        recommendationCard: language === 'en' ? DIRECT_REPORT_CARD : directReportCard,
        actions:
          activeScreen === 'help_reports'
            ? undefined
            : [{ id: 'open_help_reports', label: engine.actions.openHelpReports, variant: 'secondary' }],
      };
    }

    case 'transactions_case_a':
      return {
        text: entry.text,
        bullets: entry.bullets,
        actions:
          activeScreen === 'support_draft_case_a'
            ? [{ id: 'inspect_case_a', label: engine.actions.returnToTransaction, variant: 'primary' }]
            : [
                { id: 'inspect_case_a', label: engine.actions.viewPaymentStatus, variant: 'primary' },
                {
                  id: 'open_support_draft_case_a',
                  label: engine.actions.prepareSupportRequest,
                  variant: 'secondary',
                },
              ],
      };

    case 'settlement_case_b':
      return {
        text: entry.text,
        bullets: entry.bullets,
        actions:
          activeScreen === 'support_draft_case_b'
            ? [{ id: 'inspect_case_b', label: engine.actions.returnToSettlement, variant: 'primary' }]
            : [
                { id: 'inspect_case_b', label: engine.actions.reviewSettlement, variant: 'primary' },
                {
                  id: 'open_support_draft_case_b',
                  label: engine.actions.prepareSupportRequest,
                  variant: 'secondary',
                },
              ],
      };

    case 'settlement_baseline':
      return {
        text: entry.text,
        recommendationCard: language === 'en' ? DIRECT_REPORT_CARD : directReportCard,
      };

    case 'daily_collections':
      return {
        text: entry.text,
        bullets: entry.bullets,
        recommendationCard: language === 'en' ? DIRECT_REPORT_CARD : directReportCard,
      };

    case 'service_requests': {
      const asksAboutCurrentDraft =
        normalizedQuery.includes('this draft') ||
        normalizedQuery.includes('included') ||
        normalizedQuery.includes('prefilled') ||
        normalizedQuery.includes('details');
      if (activeScreen === 'support_draft_case_a' && asksAboutCurrentDraft) {
        return {
          text: engine.dynamic.draftCaseA,
          bullets: [
            `${CASE_A_TRANSACTION.reference} · ₹150 ${CASE_A_TRANSACTION.mode} (${CASE_A_TRANSACTION.outlet})`,
            `${CASE_A_TRANSACTION.date}, ${CASE_A_TRANSACTION.time}`,
          ],
        };
      }
      if (activeScreen === 'support_draft_case_b' && asksAboutCurrentDraft) {
        return {
          text: engine.dynamic.draftCaseB,
          bullets: [
            `${CASE_B_SETTLEMENT.grossEligibleSalesFormatted} − ${CASE_B_SETTLEMENT.verifiedDeductionsFormatted} = ${CASE_B_SETTLEMENT.expectedNetSettlementFormatted}`,
            `${CASE_B_SETTLEMENT.bankCreditReceivedFormatted} credited · ${CASE_B_SETTLEMENT.unmatchedAmountFormatted} unmatched`,
          ],
        };
      }
      return {
        text: entry.text,
        actions: [
          {
            id: 'open_support_draft_case_a',
            label: engine.actions.requestForCaseA,
            variant: 'primary',
          },
          {
            id: 'open_support_draft_case_b',
            label: engine.actions.requestForCaseB,
            variant: 'secondary',
          },
        ],
      };
    }

    case 'help_articles':
      return {
        text: entry.text,
        actions: [
          { id: 'open_help_reports', label: engine.actions.openHelpReports, variant: 'primary' },
          { id: 'open_help_landing', label: engine.actions.openHelpLanding, variant: 'secondary' },
        ],
      };

    case 'follow_through_status': {
      const refNote =
        activeScreen === 'support_draft_case_a'
          ? formatTemplate(engine.dynamic.followThroughWithRef, { ref: CASE_A_TRANSACTION.reference })
          : activeScreen === 'support_draft_case_b'
            ? formatTemplate(engine.dynamic.followThroughWithRef, { ref: CASE_B_SETTLEMENT.reference })
            : '';
      return {
        text: formatTemplate(entry.text, { refNote }),
      };
    }

    case 'out_of_scope_forecast':
    case 'out_of_scope_peak_hour':
    case 'out_of_scope_staff':
    case 'out_of_scope_outlets':
      return {
        text: entry.text,
        actions:
          item.id === 'out_of_scope_staff'
            ? [{ id: 'open_help_landing', label: engine.actions.openHelpLanding, variant: 'secondary' }]
            : undefined,
      };
  }
}

/**
 * Central global Ask Vyapar intent & Advice Centre pipeline.
 * Runs the FULL intent detection, 4-tier context precedence, follow-up history,
 * mixed-topic handling, and commercial suppression logic identically for ALL 9 languages.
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
  const engine = TRANSLATION_EXTENSIONS[language].askEngine;
  const normalized = normalizeQuery(rawQuery);

  if (!normalized) {
    return {
      text: engine.emptyPrompt,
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

  // Step 7 fallback: brief localized clarification, never dump unrelated screen info
  if (matches.length === 0) {
    return {
      text: engine.clarification,
    };
  }

  // Single confident intent (unless the query explicitly joins two topics)
  const hasConjunction =
    /\b(and|also|plus|as well as)\b|[&+]|और|तथा|এবং|ও|અને|மற்றும்|ಮತ್ತು|ഒപ്പം|आणि|ਅਤੇ/.test(
      rawQuery.toLowerCase()
    );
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
      connectedSupplierContext ?? null,
      language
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
    connectedSupplierContext ?? null,
    language
  );
  const second = buildResponseForIntent(
    topTwo[1].item,
    normalized,
    activeScreen,
    effectivePromoAllowed,
    connectedSupplierContext ?? null,
    language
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

  const topic1 = engine.intents[topTwo[0].item.id].topic;
  const topic2 = engine.intents[topTwo[1].item.id].topic;

  return {
    text: `${topic1}: ${first.text}\n\n${topic2}: ${second.text}`,
    recommendationCard: chosenCard,
    actions: combinedActions.length > 0 ? combinedActions : undefined,
    externalLink: first.externalLink ?? second.externalLink,
  };
}
