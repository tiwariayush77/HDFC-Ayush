import type { ConfirmedSupplierContext } from '../data/connectedContext';
import {
  createDefaultBusinessDraft,
  type CyberBusinessDetailsDraft,
  type CyberJourneyStepNumber,
} from '../data/cyberInsuranceJourney';
import {
  DEFAULT_CLOSING_SCHEDULE,
  type ClosingLanguage,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../data/dailyClosing';
import type {
  ActiveScreenContextId,
  AskVyaparMessage,
} from '../types/askVyapar';
import {
  CROSS_SELL_DEMO_SCENARIOS,
  type CrossSellDemoScenarioId,
} from './crossSellEngine';
import {
  createInitialIssueWorkflowState,
  type IssueWorkflowState,
  type LocalSupportRequestRecord,
  type SupportCaseId,
  type SupportRequestLifecycleStatus,
} from './supportLifecycle';

export const APP_STORAGE_KEY = 'hdfc_smarthub_vyapar_state_v1';
export const APP_STORAGE_VERSION = 1;

export interface PersistedCrossSellState {
  scenarioId: CrossSellDemoScenarioId;
  supportDraftUnresolved: boolean;
  cyberCooldownActive: boolean;
  cyberDismissCount: number;
  cyberImpressionCount: number;
}

export interface PersistedCyberJourneyState {
  step: CyberJourneyStepNumber;
  draft: CyberBusinessDetailsDraft;
  consentChecked: boolean;
}

export interface PersistedAppState {
  version: number;
  issueWorkflow: IssueWorkflowState;
  closingSchedule: ClosingScheduleState;
  reviewedStaffIds: Record<string, boolean>;
  connectedContextByPersona: Partial<
    Record<MerchantPersonaId, ConfirmedSupplierContext>
  >;
  conversationsByContext: Partial<
    Record<ActiveScreenContextId, AskVyaparMessage[]>
  >;
  messageCounter: number;
  crossSell: PersistedCrossSellState;
  cyberJourney: PersistedCyberJourneyState;
  welcomeTourSeen: boolean;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

const VALID_LANGUAGES = new Set<ClosingLanguage>([
  'en',
  'bn',
  'gu',
  'hi',
  'kn',
  'ml',
  'mr',
  'pa',
  'ta',
]);
const VALID_SCENARIOS = new Set<CrossSellDemoScenarioId>(
  CROSS_SELL_DEMO_SCENARIOS.map((s) => s.id)
);
const VALID_SUPPORT_STATUSES = new Set<SupportRequestLifecycleStatus>([
  'not_started',
  'draft_preparing',
  'saved_locally',
  'closed_local_preview',
]);

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createDefaultPersistedAppState(): PersistedAppState {
  return {
    version: APP_STORAGE_VERSION,
    issueWorkflow: createInitialIssueWorkflowState(),
    closingSchedule: { ...DEFAULT_CLOSING_SCHEDULE },
    reviewedStaffIds: {},
    connectedContextByPersona: {},
    conversationsByContext: {},
    messageCounter: 0,
    crossSell: {
      scenarioId: 'healthy',
      supportDraftUnresolved: false,
      cyberCooldownActive: false,
      cyberDismissCount: 0,
      cyberImpressionCount: 0,
    },
    cyberJourney: {
      step: 1,
      draft: createDefaultBusinessDraft(),
      consentChecked: false,
    },
    welcomeTourSeen: false,
  };
}

function sanitizeRequestRecord(
  caseId: SupportCaseId,
  raw: unknown,
  fallback: LocalSupportRequestRecord
): LocalSupportRequestRecord {
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }
  const obj = raw as Record<string, unknown>;
  const rawStatus =
    typeof obj.status === 'string' &&
    VALID_SUPPORT_STATUSES.has(obj.status as SupportRequestLifecycleStatus)
      ? (obj.status as SupportRequestLifecycleStatus)
      : fallback.status;

  return {
    caseId,
    issueType:
      typeof obj.issueType === 'string' ? obj.issueType : fallback.issueType,
    reference:
      typeof obj.reference === 'string' ? obj.reference : fallback.reference,
    amountFormatted:
      typeof obj.amountFormatted === 'string'
        ? obj.amountFormatted
        : fallback.amountFormatted,
    summary: typeof obj.summary === 'string' ? obj.summary : fallback.summary,
    note: typeof obj.note === 'string' ? obj.note : '',
    status: rawStatus,
    hasOpenedDraft: Boolean(obj.hasOpenedDraft),
    savedLocally: rawStatus === 'saved_locally' ? true : Boolean(obj.savedLocally),
    // Never allow persisted data to claim a request was submitted to HDFC Bank
    submittedToBank: false,
  };
}

function sanitizeIssueWorkflow(raw: unknown): IssueWorkflowState {
  const defaults = createInitialIssueWorkflowState();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const rawRequests =
    obj.requests && typeof obj.requests === 'object'
      ? (obj.requests as Record<string, unknown>)
      : {};

  return {
    caseAUnresolved: Boolean(obj.caseAUnresolved),
    caseBUnresolved: Boolean(obj.caseBUnresolved),
    caseAResolvedLocally: Boolean(obj.caseAResolvedLocally),
    caseBResolvedLocally: Boolean(obj.caseBResolvedLocally),
    requests: {
      case_a: sanitizeRequestRecord(
        'case_a',
        rawRequests.case_a,
        defaults.requests.case_a
      ),
      case_b: sanitizeRequestRecord(
        'case_b',
        rawRequests.case_b,
        defaults.requests.case_b
      ),
    },
  };
}

function sanitizeClosingSchedule(raw: unknown): ClosingScheduleState {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CLOSING_SCHEDULE };
  }
  const obj = raw as Record<string, unknown>;
  const language: ClosingLanguage =
    typeof obj.language === 'string' &&
    VALID_LANGUAGES.has(obj.language as ClosingLanguage)
      ? (obj.language as ClosingLanguage)
      : DEFAULT_CLOSING_SCHEDULE.language;

  const timeValue =
    typeof obj.timeValue === 'string' && /^\d{2}:\d{2}$/.test(obj.timeValue)
      ? obj.timeValue
      : DEFAULT_CLOSING_SCHEDULE.timeValue;

  return {
    language,
    timeValue,
    pendingOnly: Boolean(obj.pendingOnly),
    includeStaffBreakdown:
      typeof obj.includeStaffBreakdown === 'boolean'
        ? obj.includeStaffBreakdown
        : DEFAULT_CLOSING_SCHEDULE.includeStaffBreakdown,
    savedLabel: typeof obj.savedLabel === 'string' ? obj.savedLabel : null,
  };
}

function sanitizeConnectedContextMap(
  raw: unknown
): Partial<Record<MerchantPersonaId, ConfirmedSupplierContext>> {
  if (!raw || typeof raw !== 'object') {
    return {};
  }
  const out: Partial<Record<MerchantPersonaId, ConfirmedSupplierContext>> = {};
  const obj = raw as Record<string, unknown>;
  const personaKeys: MerchantPersonaId[] = [
    'solo_pharmacy',
    'multi_staff_hardware',
  ];

  for (const key of personaKeys) {
    const entry = obj[key];
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as Record<string, unknown>;
    if (
      typeof item.supplierName === 'string' &&
      typeof item.amountFormatted === 'string' &&
      typeof item.dueDate === 'string' &&
      typeof item.sourceKind === 'string' &&
      typeof item.sourceLabel === 'string'
    ) {
      out[key] = {
        personaId: key,
        sourceKind: item.sourceKind as ConfirmedSupplierContext['sourceKind'],
        sourceType:
          item.sourceType === 'accounting_simulation'
            ? 'accounting_simulation'
            : 'upload',
        sourceLabel: item.sourceLabel,
        connectionStatus:
          typeof item.connectionStatus === 'string'
            ? item.connectionStatus
            : 'Added',
        supplierName: item.supplierName,
        amountFormatted: item.amountFormatted,
        dueDate: item.dueDate,
        selectedFileName:
          typeof item.selectedFileName === 'string'
            ? item.selectedFileName
            : undefined,
      };
    }
  }

  return out;
}

function sanitizeConversationsMap(
  raw: unknown
): Partial<Record<ActiveScreenContextId, AskVyaparMessage[]>> {
  if (!raw || typeof raw !== 'object') {
    return {};
  }
  const out: Partial<Record<ActiveScreenContextId, AskVyaparMessage[]>> = {};
  for (const [contextId, list] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(list)) continue;
    const cleaned = list.filter((msg): msg is AskVyaparMessage => {
      if (!msg || typeof msg !== 'object') return false;
      const m = msg as Record<string, unknown>;
      return (
        typeof m.id === 'string' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        typeof m.timestamp === 'string'
      );
    });
    if (cleaned.length > 0) {
      out[contextId as ActiveScreenContextId] = cleaned;
    }
  }
  return out;
}

function sanitizeCrossSell(raw: unknown): PersistedCrossSellState {
  const defaults = createDefaultPersistedAppState().crossSell;
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const scenarioId: CrossSellDemoScenarioId =
    typeof obj.scenarioId === 'string' &&
    VALID_SCENARIOS.has(obj.scenarioId as CrossSellDemoScenarioId)
      ? (obj.scenarioId as CrossSellDemoScenarioId)
      : defaults.scenarioId;

  return {
    scenarioId,
    supportDraftUnresolved: Boolean(obj.supportDraftUnresolved),
    cyberCooldownActive: Boolean(obj.cyberCooldownActive),
    cyberDismissCount:
      typeof obj.cyberDismissCount === 'number' &&
      Number.isFinite(obj.cyberDismissCount) &&
      obj.cyberDismissCount >= 0
        ? Math.floor(obj.cyberDismissCount)
        : 0,
    cyberImpressionCount:
      typeof obj.cyberImpressionCount === 'number' &&
      Number.isFinite(obj.cyberImpressionCount) &&
      obj.cyberImpressionCount >= 0
        ? Math.floor(obj.cyberImpressionCount)
        : 0,
  };
}

function sanitizeCyberJourney(raw: unknown): PersistedCyberJourneyState {
  const defaults = createDefaultPersistedAppState().cyberJourney;
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Record<string, unknown>;
  const rawStep =
    typeof obj.step === 'number' && Number.isInteger(obj.step)
      ? obj.step
      : defaults.step;
  const step = (
    rawStep >= 1 && rawStep <= 6 ? rawStep : 1
  ) as CyberJourneyStepNumber;

  const rawDraft =
    obj.draft && typeof obj.draft === 'object'
      ? (obj.draft as Record<string, unknown>)
      : {};

  return {
    step,
    draft: {
      businessName:
        typeof rawDraft.businessName === 'string'
          ? rawDraft.businessName
          : defaults.draft.businessName,
      businessCategory:
        typeof rawDraft.businessCategory === 'string'
          ? rawDraft.businessCategory
          : defaults.draft.businessCategory,
      contactName:
        typeof rawDraft.contactName === 'string'
          ? rawDraft.contactName
          : defaults.draft.contactName,
      contactMobile:
        typeof rawDraft.contactMobile === 'string'
          ? rawDraft.contactMobile
          : defaults.draft.contactMobile,
      city:
        typeof rawDraft.city === 'string'
          ? rawDraft.city
          : defaults.draft.city,
      pinCode:
        typeof rawDraft.pinCode === 'string'
          ? rawDraft.pinCode
          : defaults.draft.pinCode,
    },
    consentChecked: Boolean(obj.consentChecked),
  };
}

/**
 * Loads and validates persisted non-sensitive app state from localStorage.
 * Falls back safely to clean defaults if storage is unavailable, corrupt, or outdated.
 */
export function loadPersistedAppState(
  storage: StorageLike | null = getDefaultStorage()
): PersistedAppState {
  const defaults = createDefaultPersistedAppState();
  if (!storage) return defaults;

  try {
    const rawText = storage.getItem(APP_STORAGE_KEY);
    if (!rawText) return defaults;

    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const obj = parsed as Record<string, unknown>;
    if (obj.version !== APP_STORAGE_VERSION) return defaults;

    const rawReviewed =
      obj.reviewedStaffIds && typeof obj.reviewedStaffIds === 'object'
        ? (obj.reviewedStaffIds as Record<string, unknown>)
        : {};
    const reviewedStaffIds: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(rawReviewed)) {
      if (typeof v === 'boolean') reviewedStaffIds[k] = v;
    }

    const messageCounter =
      typeof obj.messageCounter === 'number' &&
      Number.isFinite(obj.messageCounter) &&
      obj.messageCounter >= 0
        ? Math.floor(obj.messageCounter)
        : 0;

    return {
      version: APP_STORAGE_VERSION,
      issueWorkflow: sanitizeIssueWorkflow(obj.issueWorkflow),
      closingSchedule: sanitizeClosingSchedule(obj.closingSchedule),
      reviewedStaffIds,
      connectedContextByPersona: sanitizeConnectedContextMap(
        obj.connectedContextByPersona
      ),
      conversationsByContext: sanitizeConversationsMap(
        obj.conversationsByContext
      ),
      messageCounter,
      crossSell: sanitizeCrossSell(obj.crossSell),
      cyberJourney: sanitizeCyberJourney(obj.cyberJourney),
      welcomeTourSeen: Boolean(obj.welcomeTourSeen),
    };
  } catch {
    return defaults;
  }
}

export function savePersistedAppState(
  state: PersistedAppState,
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(APP_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedAppState(
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  if (!storage) return false;
  try {
    storage.removeItem(APP_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
