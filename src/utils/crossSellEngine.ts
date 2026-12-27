import {
  RECOMMENDATION_BY_ID,
  type CrossSellRecommendation,
} from '../data/recommendations';
import type { ActiveScreenContextId } from '../types/askVyapar';

export const MAX_RECOMMENDATIONS_PER_SCREEN = 1;
export const DEFAULT_FREQUENCY_CAP = 1;
export const MAX_DISMISSALS_BEFORE_SUPPRESS = 2;

export type CrossSellDemoScenarioId =
  | 'healthy'
  | 'case_a_unresolved'
  | 'case_b_unresolved'
  | 'support_draft_active'
  | 'active_payment_journey'
  | 'active_support_journey'
  | 'cooldown_active'
  | 'dismissed_twice'
  | 'frequency_cap_reached'
  | 'already_visible'
  | 'soundbox_high_upi'
  | 'od_cash_flow_gap'
  | 'vendor_payments_payable'
  | 'resolved_recheck'
  | 'no_eligible_offer';

export interface CrossSellDemoScenario {
  id: CrossSellDemoScenarioId;
  number: number;
  label: string;
  shortDescription: string;
  expectedOutcome: string;
}

export const CROSS_SELL_DEMO_SCENARIOS: readonly CrossSellDemoScenario[] = [
  {
    id: 'healthy',
    number: 1,
    label: 'Healthy merchant — Cyber Insurance',
    shortDescription:
      'Healthy state with no unresolved issues, cooldown, or active interruptions.',
    expectedOutcome: 'Display Cyber Insurance (observed optional cover).',
  },
  {
    id: 'case_a_unresolved',
    number: 2,
    label: 'Case A unresolved — suppress',
    shortDescription:
      'UPI-CASE-A-001 (₹150.00) pending acquirer confirmation.',
    expectedOutcome: 'Suppress all promotions (Rule 2).',
  },
  {
    id: 'case_b_unresolved',
    number: 3,
    label: 'Case B unresolved — suppress',
    shortDescription: 'ST-241224-018 has ₹122 unmatched difference.',
    expectedOutcome: 'Suppress all promotions (Rule 2).',
  },
  {
    id: 'support_draft_active',
    number: 4,
    label: 'Active support draft — suppress',
    shortDescription: 'Support draft in Awaiting Bank Verification state.',
    expectedOutcome: 'Suppress all promotions (Rule 2).',
  },
  {
    id: 'active_payment_journey',
    number: 5,
    label: 'Active payment journey — suppress',
    shortDescription: 'Merchant simulated inside an active payment flow.',
    expectedOutcome: 'Suppress all promotions (Rule 3).',
  },
  {
    id: 'active_support_journey',
    number: 6,
    label: 'Active support journey — suppress',
    shortDescription: 'Merchant simulated inside Help & Support resolution.',
    expectedOutcome: 'Suppress all promotions (Rule 3).',
  },
  {
    id: 'cooldown_active',
    number: 7,
    label: 'Cooldown active — suppress',
    shortDescription: 'Offer recently dismissed or viewed within cooldown.',
    expectedOutcome: 'Suppress until cooldown clears (Rule 4).',
  },
  {
    id: 'dismissed_twice',
    number: 8,
    label: 'Offer dismissed twice — suppress',
    shortDescription: 'Merchant dismissed the offer 2 times in this session.',
    expectedOutcome: 'Suppress further exposure (Rule 4).',
  },
  {
    id: 'frequency_cap_reached',
    number: 9,
    label: 'Frequency cap reached — suppress',
    shortDescription: 'Session impression count reached cap of 1.',
    expectedOutcome: 'Suppress further exposure (Rule 4).',
  },
  {
    id: 'already_visible',
    number: 10,
    label: 'Recommendation already visible — no duplicate',
    shortDescription: 'Slot already displays 1 recommendation on screen.',
    expectedOutcome: 'Block second recommendation (Rule 1).',
  },
  {
    id: 'soundbox_high_upi',
    number: 11,
    label: 'High UPI, no Soundbox context',
    shortDescription:
      'Illustrative flag: high UPI activity without confirmed Soundbox context.',
    expectedOutcome: 'Display illustrative Soundbox concept (not a live claim).',
  },
  {
    id: 'od_cash_flow_gap',
    number: 12,
    label: 'Cash-flow gap + explicit OD flag',
    shortDescription:
      'Supplier payable + separately supplied demo cash-flow gap + explicit OD eligibility flag.',
    expectedOutcome: 'Display illustrative Dukandar Overdraft concept.',
  },
  {
    id: 'vendor_payments_payable',
    number: 13,
    label: 'Confirmed supplier payable — Vendor Payments',
    shortDescription:
      'Confirmed supplier payable without cash-flow gap or OD flag.',
    expectedOutcome: 'Display illustrative Vendor Payments concept.',
  },
  {
    id: 'resolved_recheck',
    number: 14,
    label: 'Returned after resolving issue',
    shortDescription:
      'Previously unresolved issue cleared; BizView re-evaluates eligibility.',
    expectedOutcome: 'Re-allow eligible recommendation on healthy state.',
  },
  {
    id: 'no_eligible_offer',
    number: 15,
    label: 'No eligible recommendation',
    shortDescription: 'Eligibility check returns false / no matching offer.',
    expectedOutcome: 'Display no promotional offer (Rule 5).',
  },
] as const;

export interface CrossSellEvaluationInput {
  activeScreen: ActiveScreenContextId;
  unresolvedCaseA: boolean;
  unresolvedCaseB: boolean;
  hasActiveSupportDraft: boolean;
  inActivePaymentJourney?: boolean;
  inActiveSupportJourney?: boolean;
  cooldownActive: boolean;
  dismissCount?: number;
  impressionCount: number;
  frequencyCap?: number;
  isEligible?: boolean;
  alreadyVisibleOnScreen?: number;
  highUpiActivityNoSoundbox?: boolean;
  hasConfirmedSupplierPayable?: boolean;
  explicitCashFlowGap?: boolean;
  explicitOdEligibilityFlag?: boolean;
}

export type CrossSellSuppressionCode =
  | 'rule_1_max_one_per_screen'
  | 'rule_2_unresolved_issue'
  | 'rule_3_active_journey'
  | 'rule_4_cooldown_or_cap'
  | 'rule_5_not_eligible'
  | 'no_verified_product_for_screen';

export type SuppressionDisplayKey =
  | 'open_support_request'
  | 'pending_upi_payment'
  | 'settlement_difference'
  | 'pending_and_settlement'
  | 'active_journey'
  | 'recent_dismissal'
  | 'frequency_limit'
  | 'no_eligible_offer';

export interface CrossSellDecision {
  allowed: boolean;
  recommendation: CrossSellRecommendation | null;
  suppressionCodes: CrossSellSuppressionCode[];
  suppressionReasons: string[];
  suppressionDisplayKey?: SuppressionDisplayKey;
  eligibilityExplanation: string;
  statusSummary: string;
  activeScenarioHint: string;
  inputsUsed: string[];
}

export function buildCrossSellInputFromScenario(
  scenarioId: CrossSellDemoScenarioId,
  activeScreen: ActiveScreenContextId,
  runtimeOverrides?: {
    unresolvedCaseA?: boolean;
    unresolvedCaseB?: boolean;
    hasActiveSupportDraft?: boolean;
    cooldownActive?: boolean;
    dismissCount?: number;
    impressionCount?: number;
    hasConfirmedSupplierPayable?: boolean;
  }
): CrossSellEvaluationInput {
  const unresolvedCaseA =
    runtimeOverrides?.unresolvedCaseA ?? scenarioId === 'case_a_unresolved';
  const unresolvedCaseB =
    runtimeOverrides?.unresolvedCaseB ?? scenarioId === 'case_b_unresolved';
  const hasActiveSupportDraft =
    scenarioId === 'support_draft_active' ||
    Boolean(runtimeOverrides?.hasActiveSupportDraft);
  const inActivePaymentJourney = scenarioId === 'active_payment_journey';
  const inActiveSupportJourney = scenarioId === 'active_support_journey';
  const cooldownActive =
    scenarioId === 'cooldown_active' ||
    Boolean(runtimeOverrides?.cooldownActive);
  const dismissCount =
    scenarioId === 'dismissed_twice'
      ? Math.max(MAX_DISMISSALS_BEFORE_SUPPRESS, runtimeOverrides?.dismissCount ?? 2)
      : runtimeOverrides?.dismissCount ?? 0;
  const impressionCount =
    scenarioId === 'frequency_cap_reached'
      ? Math.max(DEFAULT_FREQUENCY_CAP, runtimeOverrides?.impressionCount ?? 1)
      : runtimeOverrides?.impressionCount ?? 0;
  const alreadyVisibleOnScreen = scenarioId === 'already_visible' ? 1 : 0;
  const isEligible = scenarioId !== 'no_eligible_offer';

  const highUpiActivityNoSoundbox = scenarioId === 'soundbox_high_upi';
  const hasConfirmedSupplierPayable =
    scenarioId === 'vendor_payments_payable' ||
    scenarioId === 'od_cash_flow_gap' ||
    (scenarioId === 'healthy' &&
      Boolean(runtimeOverrides?.hasConfirmedSupplierPayable));
  const explicitCashFlowGap = scenarioId === 'od_cash_flow_gap';
  const explicitOdEligibilityFlag = scenarioId === 'od_cash_flow_gap';

  return {
    activeScreen,
    unresolvedCaseA,
    unresolvedCaseB,
    hasActiveSupportDraft,
    inActivePaymentJourney,
    inActiveSupportJourney,
    cooldownActive,
    dismissCount,
    impressionCount,
    frequencyCap: DEFAULT_FREQUENCY_CAP,
    isEligible,
    alreadyVisibleOnScreen,
    highUpiActivityNoSoundbox,
    hasConfirmedSupplierPayable,
    explicitCashFlowGap,
    explicitOdEligibilityFlag,
  };
}

/**
 * Single centralized cross-selling eligibility & suppression engine (Stage 7.2D).
 * Enforces all five mandatory safeguards before selecting at most one offer.
 */
export function evaluateCrossSellEligibility(
  input: CrossSellEvaluationInput
): CrossSellDecision {
  const suppressionCodes: CrossSellSuppressionCode[] = [];
  const suppressionReasons: string[] = [];
  const frequencyCap = input.frequencyCap ?? DEFAULT_FREQUENCY_CAP;
  const alreadyVisible = input.alreadyVisibleOnScreen ?? 0;
  const dismissCount = input.dismissCount ?? 0;

  const inputsUsed: string[] = [
    `Screen: ${input.activeScreen}`,
    `Unresolved A/B: ${input.unresolvedCaseA ? 'A' : 'none'} / ${input.unresolvedCaseB ? 'B' : 'none'}`,
    `Support draft active: ${input.hasActiveSupportDraft ? 'yes' : 'no'}`,
    `Cooldown: ${input.cooldownActive ? 'active' : 'off'}`,
    `Dismissals: ${dismissCount}/${MAX_DISMISSALS_BEFORE_SUPPRESS}`,
    `Impressions: ${input.impressionCount}/${frequencyCap}`,
    `Confirmed supplier payable: ${input.hasConfirmedSupplierPayable ? 'yes' : 'no'}`,
    `Explicit cash-flow gap + OD flag: ${input.explicitCashFlowGap && input.explicitOdEligibilityFlag ? 'yes' : 'no'}`,
    `High UPI / no Soundbox flag: ${input.highUpiActivityNoSoundbox ? 'yes' : 'no'}`,
  ];

  // Rule 1: Maximum one recommendation per screen
  if (alreadyVisible >= MAX_RECOMMENDATIONS_PER_SCREEN) {
    suppressionCodes.push('rule_1_max_one_per_screen');
    suppressionReasons.push(
      'Rule 1: Maximum one recommendation per screen is already displayed — duplicate blocked.'
    );
  }

  // Rule 2: Suppress all promotional recommendations while any issue remains unresolved
  if (input.unresolvedCaseA) {
    suppressionCodes.push('rule_2_unresolved_issue');
    suppressionReasons.push(
      'Rule 2: Pending ₹150 UPI payment (UPI-CASE-A-001) remains unresolved.'
    );
  }
  if (input.unresolvedCaseB) {
    suppressionCodes.push('rule_2_unresolved_issue');
    suppressionReasons.push(
      'Rule 2: Settlement difference (ST-241224-018, ₹122 unmatched) remains unresolved.'
    );
  }
  if (input.hasActiveSupportDraft) {
    suppressionCodes.push('rule_2_unresolved_issue');
    suppressionReasons.push(
      'Rule 2: Support draft (Awaiting Bank Verification) remains unresolved.'
    );
  }

  // Rule 3: Never interrupt active payment flows, support journeys, or investigations
  const isInActivePaymentFlow =
    input.activeScreen === 'payments' || Boolean(input.inActivePaymentJourney);
  const isInActiveSupportFlow =
    input.activeScreen === 'help_landing' ||
    input.activeScreen === 'help_reports' ||
    input.activeScreen === 'support_draft_case_a' ||
    input.activeScreen === 'support_draft_case_b' ||
    Boolean(input.inActiveSupportJourney);
  const isInInvestigationScreen =
    input.activeScreen === 'transaction' || input.activeScreen === 'settlements';

  if (isInActivePaymentFlow) {
    suppressionCodes.push('rule_3_active_journey');
    suppressionReasons.push(
      'Rule 3: Promotions are suppressed during an active payment flow.'
    );
  }
  if (isInActiveSupportFlow) {
    suppressionCodes.push('rule_3_active_journey');
    suppressionReasons.push(
      'Rule 3: Promotions are suppressed during an active support-resolution journey.'
    );
  }
  if (isInInvestigationScreen) {
    suppressionCodes.push('rule_3_active_journey');
    suppressionReasons.push(
      'Rule 3: Promotions are suppressed while reviewing a transaction or settlement.'
    );
  }

  // Rule 4: Cooldown, repeated dismissal, and frequency caps
  if (dismissCount >= MAX_DISMISSALS_BEFORE_SUPPRESS) {
    suppressionCodes.push('rule_4_cooldown_or_cap');
    suppressionReasons.push(
      `Rule 4: Offer was dismissed ${dismissCount} times in this session — further exposure suppressed.`
    );
  } else if (input.cooldownActive) {
    suppressionCodes.push('rule_4_cooldown_or_cap');
    suppressionReasons.push(
      'Rule 4: Cooldown active — you recently dismissed this recommendation.'
    );
  } else if (input.impressionCount >= frequencyCap) {
    suppressionCodes.push('rule_4_cooldown_or_cap');
    suppressionReasons.push(
      `Rule 4: Session frequency cap (${frequencyCap}) reached.`
    );
  }

  // Rule 5: Healthy, eligible state only
  if (input.isEligible === false) {
    suppressionCodes.push('rule_5_not_eligible');
    suppressionReasons.push(
      'Rule 5: No eligible recommendation matched for the current state.'
    );
  }

  // Restrict Home slot recommendations strictly to BizView
  if (input.activeScreen !== 'bizview') {
    suppressionCodes.push('no_verified_product_for_screen');
    suppressionReasons.push(
      'No recommendation slot is active on this screen.'
    );
  }

  if (suppressionCodes.length > 0) {
    const primaryReason = suppressionReasons[0];
    let suppressionDisplayKey: SuppressionDisplayKey = 'no_eligible_offer';
    let merchantSummary =
      'There are no relevant offers to show at the moment.';

    // Strict priority order:
    // 1. Unresolved support request
    // 2. Unresolved payment or settlement issue
    // 3. Active journey
    // 4. Recent dismissal or cooldown
    // 5. Frequency limit
    // 6. No eligible offer (incl. slot/screen fallback)
    if (input.hasActiveSupportDraft) {
      suppressionDisplayKey = 'open_support_request';
      merchantSummary =
        "We'll keep business offers out of the way while you review your saved request.";
    } else if (input.unresolvedCaseA && input.unresolvedCaseB) {
      suppressionDisplayKey = 'pending_and_settlement';
      merchantSummary =
        "We'll keep offers out of the way while you review your pending payment and settlement difference.";
    } else if (input.unresolvedCaseA) {
      suppressionDisplayKey = 'pending_upi_payment';
      merchantSummary =
        "This payment needs your attention. We'll keep offers out of the way while you review it.";
    } else if (input.unresolvedCaseB) {
      suppressionDisplayKey = 'settlement_difference';
      merchantSummary =
        "We'll keep offers out of the way while you review the settlement difference.";
    } else if (suppressionCodes.includes('rule_3_active_journey')) {
      suppressionDisplayKey = 'active_journey';
      merchantSummary =
        "We'll keep offers out of the way while you complete this task.";
    } else if (dismissCount >= MAX_DISMISSALS_BEFORE_SUPPRESS || input.cooldownActive) {
      suppressionDisplayKey = 'recent_dismissal';
      merchantSummary =
        "You can explore available business services whenever you're ready.";
    } else if (input.impressionCount >= frequencyCap) {
      suppressionDisplayKey = 'frequency_limit';
      merchantSummary =
        "You can explore available business services whenever you're ready.";
    } else {
      suppressionDisplayKey = 'no_eligible_offer';
      merchantSummary =
        'There are no relevant offers to show at the moment.';
    }

    return {
      allowed: false,
      recommendation: null,
      suppressionCodes: Array.from(new Set(suppressionCodes)),
      suppressionReasons,
      suppressionDisplayKey,
      eligibilityExplanation: primaryReason,
      statusSummary: merchantSummary,
      activeScenarioHint: 'Offers kept aside.',
      inputsUsed,
    };
  }

  // Deterministic contextual selection (maximum 1 offer) — never infers cash-flow gap from payable alone
  let selected: CrossSellRecommendation = RECOMMENDATION_BY_ID.cyber_insurance;
  let eligibilityExplanation =
    'Healthy state with no unresolved issues or active cooldown. Cyber Insurance is shown as an optional cover.';

  if (
    input.hasConfirmedSupplierPayable &&
    input.explicitCashFlowGap &&
    input.explicitOdEligibilityFlag
  ) {
    selected = RECOMMENDATION_BY_ID.dukandar_overdraft;
    eligibilityExplanation =
      'Shown because the demo scenario supplied all three flags: confirmed supplier payable, explicit illustrative cash-flow gap, and explicit OD eligibility flag. Not a pre-approved offer.';
  } else if (input.hasConfirmedSupplierPayable) {
    selected = RECOMMENDATION_BY_ID.vendor_payments;
    eligibilityExplanation =
      'Relevant because a supplier payable is confirmed in your current context. No cash-flow gap or credit need is inferred.';
  } else if (input.highUpiActivityNoSoundbox) {
    selected = RECOMMENDATION_BY_ID.soundbox;
    eligibilityExplanation =
      'Illustrative scenario: high UPI activity with no confirmed Soundbox context. This does not claim you currently own or lack a Soundbox.';
  }

  return {
    allowed: true,
    recommendation: selected,
    suppressionCodes: [],
    suppressionReasons: [],
    eligibilityExplanation,
    statusSummary: `Showing 1 recommendation: ${selected.title} (${selected.badgeLabel}).`,
    activeScenarioHint: 'Maximum 1 recommendation per screen · Healthy state only.',
    inputsUsed,
  };
}
