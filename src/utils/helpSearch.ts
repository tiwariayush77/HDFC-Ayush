export interface HelpCategoryMeta {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
}

export interface HelpSearchResult {
  query: string;
  normalizedQuery: string;
  tooShort: boolean;
  matchedCategoryIds: string[];
  matchesReportArticle: boolean;
  matchesCaseA: boolean;
  matchesCaseB: boolean;
  matchesInsurance: boolean;
}

const MIN_GENERIC_LENGTH = 2;

const SHORT_VALID_TERMS = new Set(['qr', 'od', 'pos', 'upi', 'gst', 'tid', 'mpr']);

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'can',
  'do',
  'for',
  'from',
  'get',
  'how',
  'i',
  'in',
  'is',
  'it',
  'me',
  'my',
  'of',
  'on',
  'or',
  'the',
  'to',
  'what',
  'where',
  'which',
  'why',
  'with',
]);

const REPORT_PHRASES = [
  'download a transaction report',
  'download transaction report',
  'transaction report',
  'download report',
  'custom report',
  'monthly report',
  'export csv',
  'mpr report',
];

const REPORT_TOKENS = [
  'report',
  'reports',
  'download',
  'downloads',
  'monthly',
  'custom',
  'csv',
  'export',
  'mpr',
];

const CASE_A_PHRASES = [
  'pending payment',
  'payment pending',
  'upi pending',
  'customer debited',
  'debited not credited',
  'stuck payment',
  'unresolved payment',
  'unresolved transaction',
  'upi-case-a-001',
];

const CASE_A_TOKENS = ['150', 'pending', 'upi', 'debit', 'debited', 'acquirer', 'stuck'];

const CASE_B_PHRASES = [
  'settlement difference',
  'settlement mismatch',
  'settlement discrepancy',
  'short settlement',
  'settlement down',
  'received less',
  'less than expected',
  'st-241224-018',
  '122 difference',
  '122 mismatch',
];

const CASE_B_TOKENS = [
  '122',
  '240',
  '16800',
  '16560',
  '16682',
  '118',
  'mismatch',
  'discrepancy',
  'unmatched',
  'deduction',
  'deductions',
  'shortfall',
  'short',
];

const INSURANCE_PHRASES = [
  'cyber insurance',
  'shop insurance',
  'dukandar suraksha',
  'cyber sachet',
  'digital theft',
  'fire and theft',
];

const INSURANCE_TOKENS = ['insurance', 'insurer', 'cyber', 'suraksha', 'policy', 'cover'];

function normalize(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[?!.,;:()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTokens(normalizedQuery: string): string[] {
  return normalizedQuery
    .split(' ')
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
}

function hasWholeToken(tokens: string[], target: string): boolean {
  return tokens.includes(target);
}

function hasPhrase(normalizedQuery: string, phrase: string): boolean {
  if (normalizedQuery === phrase) return true;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|\\s)${escaped}(\\s|$)`, 'i').test(normalizedQuery);
}

/**
 * Deterministic token & phrase matcher for Help & Support search.
 * Prevents single-letter false positives (e.g. "a", "e", "o") while preserving
 * exact terms, short payment acronyms (QR/POS/UPI/OD), and natural-language questions.
 */
export function evaluateHelpSearch(
  rawQuery: string,
  categories: readonly HelpCategoryMeta[]
): HelpSearchResult {
  const normalizedQuery = normalize(rawQuery);
  const allCategoryIds = categories.map((c) => c.id);

  if (!normalizedQuery) {
    return {
      query: rawQuery,
      normalizedQuery,
      tooShort: false,
      matchedCategoryIds: allCategoryIds,
      matchesReportArticle: false,
      matchesCaseA: false,
      matchesCaseB: false,
      matchesInsurance: false,
    };
  }

  const compact = normalizedQuery.replace(/,/g, '');
  const rawTokens = getTokens(compact);
  const meaningfulTokens = rawTokens.filter(
    (token) =>
      !STOP_WORDS.has(token) &&
      (token.length >= 3 || SHORT_VALID_TERMS.has(token) || /^\d{2,}$/.test(token))
  );

  // Enforce minimum meaningful query length — single characters & pure stop-words match nothing.
  if (compact.length < MIN_GENERIC_LENGTH || meaningfulTokens.length === 0) {
    return {
      query: rawQuery,
      normalizedQuery,
      tooShort: compact.length < MIN_GENERIC_LENGTH,
      matchedCategoryIds: [],
      matchesReportArticle: false,
      matchesCaseA: false,
      matchesCaseB: false,
      matchesInsurance: false,
    };
  }

  const matchesCategory = (cat: HelpCategoryMeta): boolean => {
    const titleLower = normalize(cat.title);
    const subtitleTokens = getTokens(normalize(cat.subtitle));
    const keywordList = cat.keywords.map((kw) => normalize(kw));

    // Exact phrase match against category title or multi-word keyword
    if (hasPhrase(compact, titleLower)) return true;
    for (const kw of keywordList) {
      if (kw.includes(' ') && hasPhrase(compact, kw)) return true;
    }

    // Meaningful token match (whole word or >=3-char prefix match on a keyword/title word)
    const titleTokens = getTokens(titleLower);
    const searchableTokens = [...titleTokens, ...subtitleTokens, ...keywordList.filter((k) => !k.includes(' '))];

    return meaningfulTokens.some((qToken) => {
      if (SHORT_VALID_TERMS.has(qToken)) {
        return searchableTokens.some((s) => s === qToken || s.startsWith(`${qToken}/`) || s === `${qToken}s`);
      }
      return searchableTokens.some(
        (s) => s === qToken || (qToken.length >= 4 && s.startsWith(qToken)) || (s.length >= 4 && qToken.startsWith(s))
      );
    });
  };

  const matchedCategoryIds = categories.filter(matchesCategory).map((c) => c.id);

  const matchesReportArticle =
    REPORT_PHRASES.some((phrase) => hasPhrase(compact, phrase)) ||
    meaningfulTokens.some((t) => REPORT_TOKENS.includes(t));

  const matchesCaseA =
    CASE_A_PHRASES.some((phrase) => hasPhrase(compact, phrase)) ||
    CASE_A_TOKENS.some((t) => hasWholeToken(meaningfulTokens, t)) ||
    (hasWholeToken(meaningfulTokens, 'payment') && hasWholeToken(meaningfulTokens, 'pending'));

  const matchesCaseB =
    CASE_B_PHRASES.some((phrase) => hasPhrase(compact, phrase)) ||
    CASE_B_TOKENS.some((t) => hasWholeToken(meaningfulTokens, t)) ||
    (hasWholeToken(meaningfulTokens, 'settlement') &&
      (hasWholeToken(meaningfulTokens, 'difference') ||
        hasWholeToken(meaningfulTokens, 'down') ||
        hasWholeToken(meaningfulTokens, 'less') ||
        hasWholeToken(meaningfulTokens, 'pending') ||
        hasWholeToken(meaningfulTokens, 'issue')));

  const matchesInsurance =
    INSURANCE_PHRASES.some((phrase) => hasPhrase(compact, phrase)) ||
    INSURANCE_TOKENS.some((t) => hasWholeToken(meaningfulTokens, t));

  return {
    query: rawQuery,
    normalizedQuery,
    tooShort: false,
    matchedCategoryIds,
    matchesReportArticle,
    matchesCaseA,
    matchesCaseB,
    matchesInsurance,
  };
}
