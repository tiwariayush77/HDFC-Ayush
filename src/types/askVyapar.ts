import type { NavTabId } from './shell';

export type AskVyaparMode = 'closed' | 'half' | 'full';

export type ActiveScreenContextId =
  | 'bizview'
  | 'transaction'
  | 'settlements'
  | 'payments'
  | 'profile'
  | 'help_landing'
  | 'help_reports'
  | 'support_draft_case_a'
  | 'support_draft_case_b';

export type AskVyaparActionId =
  | 'download_settlement_report'
  | 'download_transaction_report_csv'
  | 'inspect_case_a'
  | 'inspect_case_b'
  | 'open_support_draft_case_a'
  | 'open_support_draft_case_b'
  | 'open_help_landing'
  | 'open_help_reports'
  | 'open_grow_business'
  | 'open_cyber_insurance'
  | 'open_connected_context'
  | 'explore_pos_info'
  | 'explore_soundbox_info'
  | 'explore_sms_pay_info'
  | 'explore_overdraft_info'
  | 'explore_vendor_payments';

export interface AskVyaparAction {
  id: AskVyaparActionId;
  label: string;
  variant: 'primary' | 'secondary';
}

export interface AdviceRecommendationCard {
  label: string;
  title: string;
  whyRelevant: string;
  outcome: string;
  ctaLabel: string;
  actionId: AskVyaparActionId;
}

export interface AskVyaparExternalLink {
  label: string;
  href: string;
}

export interface AskVyaparMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  datasetTag?: string;
  bullets?: string[];
  actions?: AskVyaparAction[];
  recommendationCard?: AdviceRecommendationCard;
  externalLink?: AskVyaparExternalLink;
  timestamp: string;
}

export interface ScreenAssistantContext {
  screenId: ActiveScreenContextId;
  tabId: NavTabId;
  screenLabel: string;
  greeting: string;
  suggestedPrompts: string[];
  inputPlaceholder: string;
}
