export type TourStepId =
  | 'daily_closing'
  | 'ask_vyapar'
  | 'contextual_resolver'
  | 'support_handoff'
  | 'connected_context'
  | 'contextual_recommendations';

export interface TourStep {
  id: TourStepId;
  stepNumber: number;
  title: string;
  targetSelector: string;
  body: string;
  safeguardNote?: string;
  preferredPlacement?: 'top' | 'bottom' | 'auto';
}

export const TOTAL_TOUR_STEPS = 6;

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'daily_closing',
    stepNumber: 1,
    title: 'Daily Closing',
    targetSelector: '[data-tour="daily-closing-strip"]',
    body: 'Know what came in today, what needs attention and what you still owe.',
    preferredPlacement: 'auto',
  },
  {
    id: 'ask_vyapar',
    stepNumber: 2,
    title: 'Ask Vyapar',
    targetSelector: '[data-tour="ask-half-sheet-header"]',
    body: "Don't explain your problem again. Ask Vyapar already knows what you're looking at.",
    preferredPlacement: 'top',
  },
  {
    id: 'contextual_resolver',
    stepNumber: 3,
    title: 'Understand payment status',
    targetSelector: '[data-tour="transaction-resolver-cta"]',
    body: 'Open Ask Vyapar right from this payment to check what happened before raising support.',
    preferredPlacement: 'bottom',
  },
  {
    id: 'support_handoff',
    stepNumber: 4,
    title: 'Support Request',
    targetSelector: '[data-tour="support-draft-card"]',
    body: 'If you need help, the payment details carry forward automatically. Review details and save your request—nothing is sent to HDFC Bank automatically.',
    preferredPlacement: 'bottom',
  },
  {
    id: 'connected_context',
    stepNumber: 5,
    title: 'Connected Business Context',
    targetSelector: '[data-tour="connected-context-sheet"]',
    body: "Bring supplier dues into the same business view. Ask Vyapar about what you owe and when it's due.",
    preferredPlacement: 'top',
  },
  {
    id: 'contextual_recommendations',
    stepNumber: 6,
    title: 'Relevant suggestions',
    targetSelector: '[data-tour="grow-business-slot"]',
    body: 'See a relevant option when everything is clear. Open payment or settlement issues always come first.',
    safeguardNote:
      'At most one suggestion per screen; paused whenever an issue is open.',
    preferredPlacement: 'auto',
  },
];
