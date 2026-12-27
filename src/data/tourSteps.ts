export type TourStepId =
  | 'bizview_glance'
  | 'daily_closing'
  | 'ask_intro'
  | 'ask_demo'
  | 'support_listening'
  | 'ask_anything';

export interface TourStep {
  id: TourStepId;
  stepNumber: number;
  title: string;
  targetSelector: string;
  body: string;
  preferredPlacement?: 'top' | 'bottom' | 'auto';
}

export const TOTAL_TOUR_STEPS = 6;

// Prompts verified to return real grounded answers on BizView in askVyaparEngine
export const TOUR_GENERAL_PROMPTS: readonly string[] = [
  'What payments are pending?',
  'Explain this settlement.',
  "Summarise today's collections.",
  'How are my sales compared with yesterday?',
];

export const TOUR_GENERAL_TAKEAWAY =
  "Ask about pending payments, today's sales or a settlement — Vyapar already knows what you're looking at.";

export const TOUR_WELCOME_LOCKUP = 'HDFC Bank · SmartHub Vyapar';
export const TOUR_INTRO_HEADING = 'Welcome to SmartHub Vyapar';
export const TOUR_INTRO_PROMISE = "We're with you, every step of the way.";
export const TOUR_INTRO_SKIP_CTA = 'Skip Intro';

export const TOUR_CLOSING_LINE_1 = 'Your business has its own journey.';
export const TOUR_CLOSING_LINE_2 =
  "We're here to make things a little easier, every day.";
export const TOUR_CLOSING_BRAND_LINE = 'We understand your world.';
export const TOUR_CLOSING_CTA = 'Explore SmartHub Vyapar';

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'bizview_glance',
    stepNumber: 1,
    title: 'Your business, at a glance',
    targetSelector: '[data-tour="bizview-overview"]',
    body: 'Collections, transactions and settlements — all in one place, so you start every day with clarity.',
    preferredPlacement: 'bottom',
  },
  {
    id: 'daily_closing',
    stepNumber: 2,
    title: 'Close your day with confidence',
    targetSelector: '[data-tour="daily-closing-strip"]',
    body: "Check what came in, what's still pending and what needs a quick look before you wrap up.",
    preferredPlacement: 'bottom',
  },
  {
    id: 'ask_intro',
    stepNumber: 3,
    title: 'Have a question? Just ask.',
    targetSelector: '[data-tour="ask-vyapar-fab"]',
    body: "No need to hunt through menus. Ask Vyapar understands the screen you're on and helps you find answers quickly.",
    preferredPlacement: 'top',
  },
  {
    id: 'ask_demo',
    stepNumber: 4,
    title: 'See Ask Vyapar in action',
    targetSelector: '[data-tour="ask-vyapar-fab"]',
    body: 'A quick walkthrough of how Ask Vyapar understands your question and helps you explore options.',
    preferredPlacement: 'auto',
  },
  {
    id: 'support_listening',
    stepNumber: 5,
    title: "Have a problem? We're listening.",
    targetSelector: '[data-tour="transaction-resolver-cta"]',
    body: "Share what went wrong, and Vyapar helps carry key payment details into your support request so you don't have to retype everything.",
    preferredPlacement: 'auto',
  },
  {
    id: 'ask_anything',
    stepNumber: 6,
    title: 'Anything else on your mind?',
    targetSelector: '[data-tour="ask-half-sheet-header"]',
    body: "Ask about pending payments, today's sales or a settlement — Vyapar already knows what you're looking at.",
    preferredPlacement: 'top',
  },
];
