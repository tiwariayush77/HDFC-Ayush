export type TourStepId =
  | 'bizview_glance'
  | 'daily_closing'
  | 'ask_hero'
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

export const TOTAL_TOUR_STEPS = 5;

export const TOUR_BIZVIEW_PROMPTS: readonly string[] = [
  "Summarise today's collections.",
  "Explain today's settlement",
  'Explain my pending amount.',
];

export const TOUR_BIZVIEW_TAKEAWAY =
  "You don't have to explain everything again. Vyapar AI already has the context available on your screen.";

export const TOUR_GENERAL_PROMPTS: readonly string[] = [
  'What payments are pending?',
  'What supplier dues are coming up?',
  'Download transaction report',
  'How are my sales compared with yesterday?',
];

export const TOUR_GENERAL_TAKEAWAY =
  'Less searching. Less typing. More clarity. Ask Vyapar.';

export const TOUR_OFFER_HEADING = 'Something more for your business';
export const TOUR_OFFER_COPY =
  'Explore solutions that may make running your business easier.';

export const TOUR_CLOSING_LINE_1 = 'Your business has its own journey.';
export const TOUR_CLOSING_LINE_2 =
  "From managing everyday collections to finding the next opportunity, we're here to make things a little easier.";
export const TOUR_CLOSING_BRAND_LINE = 'We understand your world.';
export const TOUR_CLOSING_CTA = 'Explore SmartHub Vyapar';

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'bizview_glance',
    stepNumber: 1,
    title: 'Your business, at a glance',
    targetSelector: '[data-tour="bizview-overview"]',
    body: 'Your collections, transactions and settlements come together here. Start your day with a clearer picture of your business.',
    preferredPlacement: 'auto',
  },
  {
    id: 'daily_closing',
    stepNumber: 2,
    title: 'Close your day with confidence',
    targetSelector: '[data-tour="daily-closing-strip"]',
    body: "See what came in, what's pending and what needs your attention. Everything important, together.",
    preferredPlacement: 'auto',
  },
  {
    id: 'ask_hero',
    stepNumber: 3,
    title: 'Have a question? Just ask.',
    targetSelector: '[data-tour="ask-half-sheet-header"]',
    body: "No need to search or type everything. Ask Vyapar understands the screen you're on and helps you find the answer.",
    preferredPlacement: 'top',
  },
  {
    id: 'support_listening',
    stepNumber: 4,
    title: "Have a problem? We're listening.",
    targetSelector: '[data-tour="transaction-resolver-cta"]',
    body: "Tell Vyapar AI what went wrong. In supported cases, it carries the relevant details into your request so you don't have to start from scratch.",
    preferredPlacement: 'auto',
  },
  {
    id: 'ask_anything',
    stepNumber: 5,
    title: 'Anything else on your mind?',
    targetSelector: '[data-tour="ask-half-sheet-header"]',
    body: "From daily collections to transactions and business information, just ask. You don't need to start from scratch.",
    preferredPlacement: 'top',
  },
];
