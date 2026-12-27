/**
 * Controlled illustrative recommendation catalogue (Stage 7.2D / 8.2).
 * - Preserves exact verified Cyber Insurance copy from reference 03.
 * - All other entries are clearly marked illustrative recommendation concepts —
 *   NOT confirmed live HDFC offers, pre-approved offers, or terms/rates/limits.
 */

export type RecommendationId =
  | 'cyber_insurance'
  | 'dukandar_suraksha'
  | 'dukandar_overdraft'
  | 'business_credit_card'
  | 'vendor_payments'
  | 'soundbox';

export type RecommendationSourceStatus = 'observed' | 'illustrative_concept';

export interface CrossSellRecommendation {
  id: RecommendationId;
  title: string;
  shortTitleLines: [string, string];
  sourceStatus: RecommendationSourceStatus;
  badgeLabel: string;
  observedDescription: string;
  relevanceLabel: string;
  nextActionHint: string;
  optionalSummary: string;
  sectionLabel: 'Grow your business';
  ctaLabel: string;
  limitationNote: string;
}

const CONCEPT_LIMITATION =
  'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.';

export const RECOMMENDATION_CATALOGUE: readonly CrossSellRecommendation[] = [
  {
    id: 'cyber_insurance',
    title: 'Cyber Insurance',
    shortTitleLines: ['Cyber', 'Insurance'],
    sourceStatus: 'observed',
    badgeLabel: 'Optional cover',
    observedDescription:
      'Protect from digital theft of funds at just ₹2/- per day.',
    relevanceLabel:
      'Shown because no payment or settlement issues are currently open. No personalised risk check was run.',
    nextActionHint:
      'Opens the 6-step optional cover journey. No purchase or commitment.',
    optionalSummary:
      'Optional business-protection cover listed under Grow your business. Explore the details whenever convenient — no action is required.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'Explore cover',
    limitationNote:
      'Full policy terms, insurer identity, coverage limits, exclusions, and eligibility details are not available here yet.',
  },
  {
    id: 'dukandar_suraksha',
    title: 'Dukandar Suraksha Shop Insurance',
    shortTitleLines: ['Dukandar', 'Suraksha'],
    sourceStatus: 'illustrative_concept',
    badgeLabel: 'Preview info',
    observedDescription:
      'Shop-protection insurance overview for retail outlets. Product terms and pricing are unavailable here.',
    relevanceLabel:
      'Informational overview only — no shop-risk assessment or quote was performed.',
    nextActionHint: 'Opens summary details only; no application flow exists.',
    optionalSummary:
      'No live insurance product or pricing is implied here.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'View details',
    limitationNote: CONCEPT_LIMITATION,
  },
  {
    id: 'dukandar_overdraft',
    title: 'Dukandar Overdraft',
    shortTitleLines: ['Dukandar', 'Overdraft'],
    sourceStatus: 'illustrative_concept',
    badgeLabel: 'Preview info',
    observedDescription:
      'Working-capital overdraft overview. Eligibility, limits, and terms are unavailable here.',
    relevanceLabel:
      'Not inferred from a supplier bill alone. Requires separate eligibility checks.',
    nextActionHint: 'Opens summary details only; no credit application exists.',
    optionalSummary:
      'Does not imply credit approval, limit, or eligibility.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'View details',
    limitationNote: CONCEPT_LIMITATION,
  },
  {
    id: 'business_credit_card',
    title: 'Business Credit Card',
    shortTitleLines: ['Business', 'Credit Card'],
    sourceStatus: 'illustrative_concept',
    badgeLabel: 'Preview info',
    observedDescription:
      'Business credit card overview. Rates, limits, and fees are unavailable here.',
    relevanceLabel: 'Informational overview only; not triggered automatically.',
    nextActionHint: 'Opens summary details only; no application flow exists.',
    optionalSummary:
      'Not offered as an active pre-approved HDFC product here.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'View details',
    limitationNote: CONCEPT_LIMITATION,
  },
  {
    id: 'vendor_payments',
    title: 'Vendor Payments',
    shortTitleLines: ['Vendor', 'Payments'],
    sourceStatus: 'illustrative_concept',
    badgeLabel: 'Track payables',
    observedDescription:
      'Keep track of added supplier payables in one place. Payments cannot be initiated here yet.',
    relevanceLabel:
      'Shown because a supplier payable is added in your business context. No cash-flow gap is inferred.',
    nextActionHint: 'Opens your saved supplier details (view only — no payment action).',
    optionalSummary:
      'View supplier dues alongside your closing summary. Payments cannot be initiated or completed here yet.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'View details',
    limitationNote: CONCEPT_LIMITATION,
  },
  {
    id: 'soundbox',
    title: 'Soundbox',
    shortTitleLines: ['UPI', 'Soundbox'],
    sourceStatus: 'illustrative_concept',
    badgeLabel: 'Preview info',
    observedDescription:
      'Audio payment confirmation overview for stores accepting UPI payments.',
    relevanceLabel:
      'Informational overview only — does not claim you own or lack a Soundbox.',
    nextActionHint: 'Opens summary details only; ordering is unavailable here.',
    optionalSummary:
      'Pricing, availability, and live ordering are not available here.',
    sectionLabel: 'Grow your business',
    ctaLabel: 'View details',
    limitationNote: CONCEPT_LIMITATION,
  },
] as const;

export const RECOMMENDATION_BY_ID: Record<
  RecommendationId,
  CrossSellRecommendation
> = Object.fromEntries(
  RECOMMENDATION_CATALOGUE.map((item) => [item.id, item])
) as Record<RecommendationId, CrossSellRecommendation>;

export const CYBER_INSURANCE_RECOMMENDATION =
  RECOMMENDATION_BY_ID.cyber_insurance;
