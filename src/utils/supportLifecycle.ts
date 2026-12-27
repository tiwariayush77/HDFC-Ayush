import { CASE_A_TRANSACTION } from '../data/caseA';
import { CASE_B_SETTLEMENT } from '../data/caseB';

export type SupportCaseId = 'case_a' | 'case_b';

/**
 * Local-only support request lifecycle.
 * No live HDFC ticket submission exists in this prototype, so `submittedToBank`
 * is strictly always `false`.
 */
export type SupportRequestLifecycleStatus =
  | 'not_started'
  | 'draft_preparing'
  | 'saved_locally'
  | 'closed_local_preview';

export interface LocalSupportRequestRecord {
  caseId: SupportCaseId;
  issueType: string;
  reference: string;
  amountFormatted: string;
  summary: string;
  note: string;
  status: SupportRequestLifecycleStatus;
  hasOpenedDraft: boolean;
  savedLocally: boolean;
  submittedToBank: false;
}

export interface IssueWorkflowState {
  caseAUnresolved: boolean;
  caseBUnresolved: boolean;
  caseAResolvedLocally: boolean;
  caseBResolvedLocally: boolean;
  requests: Record<SupportCaseId, LocalSupportRequestRecord>;
}

export const SUPPORT_LIFECYCLE_LABELS: Record<SupportRequestLifecycleStatus, string> = {
  not_started: 'Not started',
  draft_preparing: 'Draft in progress',
  saved_locally: 'Saved · Not submitted to bank',
  closed_local_preview: 'Closed · Not submitted to bank',
};

export function createInitialSupportRequest(
  caseId: SupportCaseId
): LocalSupportRequestRecord {
  if (caseId === 'case_a') {
    return {
      caseId: 'case_a',
      issueType: 'Pending UPI payment',
      reference: CASE_A_TRANSACTION.reference,
      amountFormatted: CASE_A_TRANSACTION.amountFormatted,
      summary:
        'Customer debit is recorded, but final acquirer confirmation is not matched and settlement credit is pending.',
      note: '',
      status: 'not_started',
      hasOpenedDraft: false,
      savedLocally: false,
      submittedToBank: false,
    };
  }

  return {
    caseId: 'case_b',
    issueType: 'Settlement difference',
    reference: CASE_B_SETTLEMENT.reference,
    amountFormatted: `${CASE_B_SETTLEMENT.unmatchedAmountFormatted} unmatched`,
    summary:
      'Bank credit is ₹122 below expected net settlement after ₹118 in verified deductions.',
    note: '',
    status: 'not_started',
    hasOpenedDraft: false,
    savedLocally: false,
    submittedToBank: false,
  };
}

export function createInitialIssueWorkflowState(): IssueWorkflowState {
  return {
    caseAUnresolved: false,
    caseBUnresolved: false,
    caseAResolvedLocally: false,
    caseBResolvedLocally: false,
    requests: {
      case_a: createInitialSupportRequest('case_a'),
      case_b: createInitialSupportRequest('case_b'),
    },
  };
}

/**
 * Opening a draft preview marks it as being prepared without saving or
 * submitting it, and without latching an unresolved suppression state.
 */
export function markDraftOpened(
  state: IssueWorkflowState,
  caseId: SupportCaseId
): IssueWorkflowState {
  const existing = state.requests[caseId];
  const nextStatus: SupportRequestLifecycleStatus =
    existing.status === 'saved_locally' ? 'saved_locally' : 'draft_preparing';

  return {
    ...state,
    requests: {
      ...state.requests,
      [caseId]: {
        ...existing,
        hasOpenedDraft: true,
        status: nextStatus,
      },
    },
  };
}

/**
 * Persist merchant note centrally per case so navigating away or reopening
 * always retains it.
 */
export function updateDraftNote(
  state: IssueWorkflowState,
  caseId: SupportCaseId,
  note: string
): IssueWorkflowState {
  const existing = state.requests[caseId];
  return {
    ...state,
    requests: {
      ...state.requests,
      [caseId]: {
        ...existing,
        note,
      },
    },
  };
}

/**
 * Saving a local request persists it in App state with `submittedToBank: false`.
 * It does NOT resolve the underlying payment or settlement issue.
 */
export function saveLocalSupportRequest(
  state: IssueWorkflowState,
  caseId: SupportCaseId
): IssueWorkflowState {
  const existing = state.requests[caseId];
  return {
    ...state,
    requests: {
      ...state.requests,
      [caseId]: {
        ...existing,
        hasOpenedDraft: true,
        savedLocally: true,
        status: 'saved_locally',
        submittedToBank: false,
      },
    },
  };
}

/**
 * Closing a saved local preview request removes it from the active saved-request
 * state WITHOUT resolving the underlying payment or settlement issue.
 */
export function closeLocalPreviewRequest(
  state: IssueWorkflowState,
  caseId: SupportCaseId
): IssueWorkflowState {
  const existing = state.requests[caseId];
  return {
    ...state,
    requests: {
      ...state.requests,
      [caseId]: {
        ...existing,
        savedLocally: false,
        status: 'closed_local_preview',
        submittedToBank: false,
      },
    },
  };
}

/**
 * Explicit independent resolution of the underlying issue.
 * Resolving Case A never affects Case B and vice versa.
 */
export function setUnderlyingIssueUnresolved(
  state: IssueWorkflowState,
  caseId: SupportCaseId,
  unresolved: boolean
): IssueWorkflowState {
  if (caseId === 'case_a') {
    return {
      ...state,
      caseAUnresolved: unresolved,
      caseAResolvedLocally: !unresolved,
    };
  }
  return {
    ...state,
    caseBUnresolved: unresolved,
    caseBResolvedLocally: !unresolved,
  };
}

export function getSavedLocalRequests(
  state: IssueWorkflowState
): LocalSupportRequestRecord[] {
  return (['case_a', 'case_b'] as const)
    .map((id) => state.requests[id])
    .filter((req) => req.savedLocally);
}

export function getAllStartedRequests(
  state: IssueWorkflowState
): LocalSupportRequestRecord[] {
  return (['case_a', 'case_b'] as const)
    .map((id) => state.requests[id])
    .filter((req) => req.status !== 'not_started');
}

export function hasAnySavedLocalRequest(state: IssueWorkflowState): boolean {
  return state.requests.case_a.savedLocally || state.requests.case_b.savedLocally;
}
