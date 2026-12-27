import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AskVyaparFullScreen } from './components/ask-vyapar/AskVyaparFullScreen';
import {
  AskVyaparHalfSheet,
  type PreviousConversationSummary,
} from './components/ask-vyapar/AskVyaparHalfSheet';
import type { ResolverCaseId } from './components/ask-vyapar/ContextualResolverPanel';
import { CyberInsuranceDetailSheet } from './components/cross-sell/CyberInsuranceDetailSheet';
import type { CyberJourneyOrigin } from './data/cyberInsuranceJourney';
import { HelpLandingView } from './components/help/HelpLandingView';
import { HelpReportsArticleView } from './components/help/HelpReportsArticleView';
import { SavedRequestsView } from './components/help/SavedRequestsView';
import {
  SupportDraftView,
  type SupportDraftCaseId,
} from './components/help/SupportDraftView';
import { AppShell } from './components/shell/AppShell';
import { NotificationsSheet } from './components/shell/NotificationsSheet';
import { GuidedTourOverlay } from './components/tour/GuidedTourOverlay';
import { TourOpeningScreen } from './components/tour/TourOpeningScreen';
import { useTourAudio } from './hooks/useTourAudio';
import { useLanguage } from './i18n/LanguageContext';
import { BizView } from './components/views/BizView';
import { SettlementsView } from './components/views/SettlementsView';
import { TabPlaceholder } from './components/views/TabPlaceholder';
import { TransactionView } from './components/views/TransactionView';
import {
  DailyClosingSheet,
  type ClosingSheetTab,
} from './components/closing/DailyClosingSheet';
import { ConnectedContextSheet } from './components/closing/ConnectedContextSheet';
import { WhatsAppNotificationPreview } from './components/closing/WhatsAppNotificationPreview';
import type { ConfirmedSupplierContext } from './data/connectedContext';
import {
  CLOSING_PERSONAS,
  formatTime12Hour,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from './data/dailyClosing';
import {
  APP_STORAGE_VERSION,
  clearPersistedAppState,
  createDefaultPersistedAppState,
  loadPersistedAppState,
  savePersistedAppState,
  type PersistedCyberJourneyState,
} from './utils/appPersistence';
import { CYBER_INSURANCE_RECOMMENDATION } from './data/recommendations';
import {
  TOUR_GENERAL_PROMPTS,
  TOUR_GENERAL_TAKEAWAY,
  TOUR_STEPS,
} from './data/tourSteps';
import type {
  ActiveScreenContextId,
  AskVyaparActionId,
  AskVyaparMessage,
  AskVyaparMode,
} from './types/askVyapar';
import type { NavTabId } from './types/shell';
import {
  getLocalizedScreenLabel,
  getScreenAssistantContext,
  resolveAskVyaparQuery,
} from './utils/askVyaparEngine';
import {
  buildCrossSellInputFromScenario,
  evaluateCrossSellEligibility,
  type CrossSellDemoScenarioId,
} from './utils/crossSellEngine';
import {
  closeLocalPreviewRequest,
  createInitialIssueWorkflowState,
  getAllStartedRequests,
  getSavedLocalRequests,
  hasAnySavedLocalRequest,
  markDraftOpened,
  saveLocalSupportRequest,
  updateDraftNote,
  type IssueWorkflowState,
} from './utils/supportLifecycle';
import { triggerTransactionReportDownload } from './utils/transactionReportCsv';

type HelpOverlayState =
  | { screen: 'closed' }
  | { screen: 'landing' }
  | { screen: 'requests' }
  | { screen: 'reports'; fromLanding: boolean }
  | {
      screen: 'draft';
      caseId: SupportDraftCaseId;
      originTab: NavTabId;
      returnToRequests?: boolean;
    };

type ConversationsMap = Partial<Record<ActiveScreenContextId, AskVyaparMessage[]>>;

interface TourRestoreSnapshot {
  activeTab: NavTabId;
  helpView: HelpOverlayState;
  askMode: AskVyaparMode;
  cyberSheetOpen: boolean;
  notificationsOpen: boolean;
  selectedThreadContext: ActiveScreenContextId | null;
  scrollY: number;
  resolverCaseId: ResolverCaseId | null;
  closingPersonaId: MerchantPersonaId;
  closingSheetTab: ClosingSheetTab | null;
  whatsappPreviewOpen: boolean;
  connectedSheetOpen: boolean;
  crossSellScenario: CrossSellDemoScenarioId;
  supportDraftUnresolved: boolean;
  cyberCooldownActive: boolean;
  cyberDismissCount: number;
  cyberImpressionCount: number;
}

export default function App() {
  const { language, t, ext } = useLanguage();
  const initialPersistedRef = useRef(loadPersistedAppState());
  const initialPersisted = initialPersistedRef.current;

  const [activeTab, setActiveTab] = useState<NavTabId>('bizview');
  const [askMode, setAskMode] = useState<AskVyaparMode>('closed');
  const [helpView, setHelpView] = useState<HelpOverlayState>({ screen: 'closed' });
  const [cyberSheetOpen, setCyberSheetOpen] = useState(false);
  const [cyberJourneyOrigin, setCyberJourneyOrigin] =
    useState<CyberJourneyOrigin>('grow_business');
  const [cyberReturnAskMode, setCyberReturnAskMode] =
    useState<AskVyaparMode>('closed');
  const [cyberJourney, setCyberJourney] = useState<PersistedCyberJourneyState>(
    initialPersisted.cyberJourney
  );

  // Single central cross-selling & safeguard state (persisted locally)
  const [crossSellScenario, setCrossSellScenario] =
    useState<CrossSellDemoScenarioId>(initialPersisted.crossSell.scenarioId);
  const [supportDraftUnresolved, setSupportDraftUnresolved] = useState(
    initialPersisted.crossSell.supportDraftUnresolved
  );
  const [issueWorkflow, setIssueWorkflow] = useState<IssueWorkflowState>(
    initialPersisted.issueWorkflow
  );
  const [cyberCooldownActive, setCyberCooldownActive] = useState(
    initialPersisted.crossSell.cyberCooldownActive
  );
  const [cyberDismissCount, setCyberDismissCount] = useState(
    initialPersisted.crossSell.cyberDismissCount
  );
  const [cyberImpressionCount, setCyberImpressionCount] = useState(
    initialPersisted.crossSell.cyberImpressionCount
  );

  // Embedded contextual resolver state (reuses Ask Vyapar half-sheet)
  const [resolverCaseId, setResolverCaseId] = useState<ResolverCaseId | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Single merchant identity — Shree Enterprises (daily closing separate from 22 Dec baseline)
  const [closingPersonaId] = useState<MerchantPersonaId>('solo_pharmacy');
  const [closingSchedule, setClosingSchedule] = useState<ClosingScheduleState>(
    initialPersisted.closingSchedule
  );
  const [closingSheetTab, setClosingSheetTab] = useState<ClosingSheetTab | null>(
    null
  );
  const [whatsappPreviewOpen, setWhatsappPreviewOpen] = useState(false);
  const [reviewedStaffIds, setReviewedStaffIds] = useState<Record<string, boolean>>(
    initialPersisted.reviewedStaffIds
  );

  // Connected Business Context — strictly scoped per persona (disconnection persists)
  const [connectedContextByPersona, setConnectedContextByPersona] = useState<
    Partial<Record<MerchantPersonaId, ConfirmedSupplierContext>>
  >(initialPersisted.connectedContextByPersona);
  const [connectedSheetOpen, setConnectedSheetOpen] = useState(false);

  // Per-screen conversation threads so chats never mix across contexts
  const [conversationsByContext, setConversationsByContext] =
    useState<ConversationsMap>(initialPersisted.conversationsByContext);
  const [selectedThreadContext, setSelectedThreadContext] =
    useState<ActiveScreenContextId | null>(null);

  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [welcomeTourSeen, setWelcomeTourSeen] = useState<boolean>(
    initialPersisted.welcomeTourSeen
  );
  const [showStartupWelcome, setShowStartupWelcome] = useState<boolean>(true);
  const hasCompletedStartupRef = useRef(false);
  const [tourStepIndex, setTourStepIndex] = useState<number | null>(null);
  const [tourViewMode, setTourViewMode] = useState<'step' | 'closing'>('step');
  const [tourTransitionKey, setTourTransitionKey] = useState(0);
  const tourSnapshotRef = useRef<TourRestoreSnapshot | null>(null);
  const timerRef = useRef<number | null>(null);
  const messageIdRef = useRef(initialPersisted.messageCounter);

  // Persist non-sensitive merchant workflow state on change
  useEffect(() => {
    savePersistedAppState({
      version: APP_STORAGE_VERSION,
      issueWorkflow,
      closingSchedule,
      reviewedStaffIds,
      connectedContextByPersona,
      conversationsByContext,
      messageCounter: messageIdRef.current,
      crossSell: {
        scenarioId: crossSellScenario,
        supportDraftUnresolved,
        cyberCooldownActive,
        cyberDismissCount,
        cyberImpressionCount,
      },
      cyberJourney,
      welcomeTourSeen,
    });
  }, [
    issueWorkflow,
    closingSchedule,
    reviewedStaffIds,
    connectedContextByPersona,
    conversationsByContext,
    crossSellScenario,
    supportDraftUnresolved,
    cyberCooldownActive,
    cyberDismissCount,
    cyberImpressionCount,
    cyberJourney,
    welcomeTourSeen,
  ]);

  const showNotice = useCallback((message: string) => {
    setNoticeMessage(message);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setNoticeMessage(null);
      timerRef.current = null;
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Derive actual visible screen — nested Help & Support overlays take precedence over activeTab
  const activeScreen: ActiveScreenContextId = useMemo(() => {
    switch (helpView.screen) {
      case 'landing':
      case 'requests':
        return 'help_landing';
      case 'reports':
        return 'help_reports';
      case 'draft':
        return helpView.caseId === 'case_a'
          ? 'support_draft_case_a'
          : 'support_draft_case_b';
      case 'closed':
        return activeTab;
    }
  }, [helpView, activeTab]);

  // Reset selected previous thread whenever activeScreen changes so new screens start cleanly
  useEffect(() => {
    setSelectedThreadContext(null);
  }, [activeScreen]);

  // Thread currently shown in Ask Vyapar (defaults strictly to activeScreen's own thread)
  const viewingContextId: ActiveScreenContextId =
    selectedThreadContext ?? activeScreen;

  const activeThreadMessages = useMemo(
    () => conversationsByContext[viewingContextId] ?? [],
    [conversationsByContext, viewingContextId]
  );

  // Previous conversations from OTHER screen contexts (deliberate reopen only)
  const previousConversations: PreviousConversationSummary[] = useMemo(() => {
    const entries: PreviousConversationSummary[] = [];
    for (const [key, list] of Object.entries(conversationsByContext)) {
      const contextId = key as ActiveScreenContextId;
      if (contextId === activeScreen || !list || list.length === 0) {
        continue;
      }
      const lastUser = [...list].reverse().find((m) => m.role === 'user');
      entries.push({
        contextId,
        screenLabel: getLocalizedScreenLabel(contextId, language),
        messageCount: list.length,
        lastUserPrompt: lastUser?.text ?? ext.notices.conversationHeading,
      });
    }
    return entries;
  }, [conversationsByContext, activeScreen, language, ext.notices.conversationHeading]);

  // Central cross-selling evaluation — single source of truth across app and Ask Vyapar
  const activeConnectedContext =
    connectedContextByPersona[closingPersonaId] ?? null;

  const savedLocalRequests = useMemo(
    () => getSavedLocalRequests(issueWorkflow),
    [issueWorkflow]
  );

  const startedLocalRequests = useMemo(
    () => getAllStartedRequests(issueWorkflow),
    [issueWorkflow]
  );

  const hasSavedDraftSuppression =
    supportDraftUnresolved || hasAnySavedLocalRequest(issueWorkflow);

  const crossSellDecision = useMemo(
    () =>
      evaluateCrossSellEligibility(
        buildCrossSellInputFromScenario(crossSellScenario, activeScreen, {
          unresolvedCaseA: issueWorkflow.caseAUnresolved,
          unresolvedCaseB: issueWorkflow.caseBUnresolved,
          hasActiveSupportDraft: hasSavedDraftSuppression,
          cooldownActive: cyberCooldownActive,
          dismissCount: cyberDismissCount,
          impressionCount: cyberImpressionCount,
          hasConfirmedSupplierPayable: Boolean(activeConnectedContext),
        })
      ),
    [
      crossSellScenario,
      activeScreen,
      issueWorkflow.caseAUnresolved,
      issueWorkflow.caseBUnresolved,
      hasSavedDraftSuppression,
      cyberCooldownActive,
      cyberDismissCount,
      cyberImpressionCount,
      activeConnectedContext,
    ]
  );

  const handleSelectScenario = useCallback(
    (scenarioId: CrossSellDemoScenarioId) => {
      setCrossSellScenario(scenarioId);
      setIssueWorkflow((prev) => ({
        ...prev,
        caseAUnresolved: scenarioId === 'case_a_unresolved',
        caseBUnresolved: scenarioId === 'case_b_unresolved',
        caseAResolvedLocally: false,
        caseBResolvedLocally: false,
      }));
      if (scenarioId === 'cooldown_active') {
        setSupportDraftUnresolved(false);
        setCyberCooldownActive(true);
        setCyberDismissCount(1);
        setCyberImpressionCount(0);
      } else if (scenarioId === 'dismissed_twice') {
        setSupportDraftUnresolved(false);
        setCyberCooldownActive(true);
        setCyberDismissCount(2);
        setCyberImpressionCount(0);
      } else if (scenarioId === 'frequency_cap_reached') {
        setSupportDraftUnresolved(false);
        setCyberCooldownActive(false);
        setCyberDismissCount(0);
        setCyberImpressionCount(1);
      } else if (scenarioId === 'support_draft_active') {
        setSupportDraftUnresolved(true);
        setCyberCooldownActive(false);
        setCyberDismissCount(0);
        setCyberImpressionCount(0);
      } else {
        setSupportDraftUnresolved(false);
        setCyberCooldownActive(false);
        setCyberDismissCount(0);
        setCyberImpressionCount(0);
      }
    },
    []
  );

  const handleResetCrossSell = useCallback(() => {
    setCrossSellScenario('healthy');
    setSupportDraftUnresolved(false);
    setIssueWorkflow(createInitialIssueWorkflowState());
    setCyberCooldownActive(false);
    setCyberDismissCount(0);
    setCyberImpressionCount(0);
    showNotice(ext.notices.crossSellReset);
  }, [showNotice, ext.notices.crossSellReset]);

  const handleResetAllSavedData = useCallback(() => {
    clearPersistedAppState();
    const defaults = createDefaultPersistedAppState();
    messageIdRef.current = 0;
    setIssueWorkflow(defaults.issueWorkflow);
    setClosingSchedule(defaults.closingSchedule);
    setReviewedStaffIds(defaults.reviewedStaffIds);
    setConnectedContextByPersona(defaults.connectedContextByPersona);
    setConversationsByContext(defaults.conversationsByContext);
    setSelectedThreadContext(null);
    setCrossSellScenario(defaults.crossSell.scenarioId);
    setSupportDraftUnresolved(defaults.crossSell.supportDraftUnresolved);
    setCyberCooldownActive(defaults.crossSell.cyberCooldownActive);
    setCyberDismissCount(defaults.crossSell.cyberDismissCount);
    setCyberImpressionCount(defaults.crossSell.cyberImpressionCount);
    setCyberJourney(defaults.cyberJourney);
    setResolverCaseId(null);
    setAskMode('closed');
    setHelpView({ screen: 'closed' });
    setCyberSheetOpen(false);
    setClosingSheetTab(null);
    setWhatsappPreviewOpen(false);
    setConnectedSheetOpen(false);
    setNotificationsOpen(false);
    setTourStepIndex(null);
    setTourViewMode('step');
    setWelcomeTourSeen(defaults.welcomeTourSeen);
    showNotice(ext.notices.dataResetDone);
  }, [showNotice, ext.notices.dataResetDone]);

  // Opening an unconfirmed draft marks it as being prepared WITHOUT saving
  // or latching unresolved promotion suppression.
  const openSupportDraft = useCallback(
    (
      caseId: SupportDraftCaseId,
      originTab: NavTabId,
      options?: { returnToRequests?: boolean }
    ) => {
      setAskMode('closed');
      setResolverCaseId(null);
      setIssueWorkflow((prev) => markDraftOpened(prev, caseId));
      setHelpView({
        screen: 'draft',
        caseId,
        originTab,
        returnToRequests: options?.returnToRequests,
      });
    },
    []
  );

  const openAskVyapar = useCallback(() => {
    setSelectedThreadContext(null);
    setResolverCaseId(null);
    setAskMode('half');
  }, []);

  const openCyberInsuranceJourney = useCallback(
    (origin: CyberJourneyOrigin) => {
      if (origin === 'ask_vyapar') {
        setCyberReturnAskMode(askMode === 'closed' ? 'half' : askMode);
      } else {
        setCyberReturnAskMode('closed');
      }
      setCyberJourneyOrigin(origin);
      setAskMode('closed');
      setCyberSheetOpen(true);
    },
    [askMode]
  );

  const closeCyberInsuranceJourney = useCallback(() => {
    setCyberSheetOpen(false);
    if (cyberReturnAskMode !== 'closed') {
      const modeToRestore = cyberReturnAskMode;
      setCyberReturnAskMode('closed');
      setAskMode(modeToRestore);
    }
  }, [cyberReturnAskMode]);

  const returnToGrowBusinessFromJourney = useCallback(() => {
    setCyberSheetOpen(false);
    setCyberReturnAskMode('closed');
    setAskMode('closed');
    setHelpView({ screen: 'closed' });
    setActiveTab('bizview');
    window.setTimeout(() => {
      document
        .getElementById('grow-your-business')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }, []);

  const openContextualResolver = useCallback((caseId: ResolverCaseId) => {
    setHelpView({ screen: 'closed' });
    setSelectedThreadContext(null);
    setActiveTab(caseId === 'case_a' ? 'transaction' : 'settlements');
    setResolverCaseId(caseId);
    setAskMode('half');
  }, []);

  const handleChangeSupportNote = useCallback(
    (caseId: SupportDraftCaseId, note: string) => {
      setIssueWorkflow((prev) => updateDraftNote(prev, caseId, note));
    },
    []
  );

  const handleConfirmSupportDraft = useCallback(
    (caseId: SupportDraftCaseId) => {
      setIssueWorkflow((prev) => saveLocalSupportRequest(prev, caseId));
      showNotice(ext.notices.supportSavedLocal);
    },
    [showNotice, ext.notices.supportSavedLocal]
  );

  const handleCloseLocalPreview = useCallback(
    (caseId: SupportDraftCaseId) => {
      setIssueWorkflow((prev) => {
        const next = closeLocalPreviewRequest(prev, caseId);
        if (!hasAnySavedLocalRequest(next)) {
          setSupportDraftUnresolved(false);
          setCrossSellScenario((current) =>
            current === 'support_draft_active' ? 'healthy' : current
          );
        }
        return next;
      });
      showNotice(ext.notices.supportClosedLocal);
    },
    [showNotice, ext.notices.supportClosedLocal]
  );

  const isTourActive = tourStepIndex !== null;
  const activeTourStep = isTourActive ? TOUR_STEPS[tourStepIndex] : null;
  const isStep4DemoOpen =
    !showStartupWelcome &&
    isTourActive &&
    tourViewMode === 'step' &&
    activeTourStep?.id === 'ask_demo';

  // Single audio instance active from fresh startup welcome screen through tour completion
  const {
    audioStatus: tourAudioStatus,
    toggleAudio: toggleTourAudio,
    recoverOnUserGesture: recoverTourAudioOnGesture,
    startOnGesture: startTourAudioOnGesture,
    stopImmediately: stopTourAudioImmediately,
  } = useTourAudio({
    active: showStartupWelcome || isTourActive,
    pausedForNarration: isStep4DemoOpen,
  });

  const hasOverlay =
    askMode !== 'closed' ||
    helpView.screen !== 'closed' ||
    cyberSheetOpen ||
    closingSheetTab !== null ||
    whatsappPreviewOpen ||
    connectedSheetOpen ||
    notificationsOpen;

  const handleConfirmConnectedContext = useCallback(
    (context: ConfirmedSupplierContext) => {
      setConnectedContextByPersona((prev) => ({
        ...prev,
        [context.personaId]: context,
      }));
      showNotice(ext.notices.supplierAdded);
    },
    [showNotice, ext.notices.supplierAdded]
  );

  const handleDisconnectConnectedContext = useCallback(() => {
    setConnectedContextByPersona((prev) => {
      const next = { ...prev };
      delete next[closingPersonaId];
      return next;
    });
    showNotice(ext.notices.supplierRemoved);
  }, [closingPersonaId, showNotice, ext.notices.supplierRemoved]);

  const handleToggleStaffReviewed = useCallback((staffId: string) => {
    setReviewedStaffIds((prev) => ({ ...prev, [staffId]: !prev[staffId] }));
  }, []);

  const handleSaveClosingSchedule = useCallback(() => {
    const formatted = formatTime12Hour(closingSchedule.timeValue);
    setClosingSchedule((prev) => ({
      ...prev,
      savedLabel: formatted,
    }));
    showNotice(ext.notices.closingSaved.replace('{time}', formatted));
  }, [closingSchedule.timeValue, showNotice, ext.notices.closingSaved]);

  const handleOpenClosingFromWhatsApp = useCallback(() => {
    setWhatsappPreviewOpen(false);
    setHelpView({ screen: 'closed' });
    setAskMode('closed');
    setActiveTab('bizview');
    setClosingSheetTab('summary');
    window.setTimeout(() => {
      document
        .getElementById('daily-closing-strip')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  }, []);

  const applyTourStep = useCallback((index: number) => {
    const step = TOUR_STEPS[index];
    if (!step) return;
    setCyberSheetOpen(false);
    setClosingSheetTab(null);
    setWhatsappPreviewOpen(false);
    setConnectedSheetOpen(false);
    setNotificationsOpen(false);
    setTourViewMode('step');
    setTourTransitionKey((prev) => prev + 1);

    switch (step.id) {
      case 'bizview_glance':
      case 'daily_closing':
      case 'ask_intro':
      case 'ask_demo':
        // Steps 1–4 keep Ask Vyapar sheets closed (Step 4 opens its dedicated walkthrough modal)
        setHelpView({ screen: 'closed' });
        setAskMode('closed');
        setResolverCaseId(null);
        setSelectedThreadContext(null);
        setActiveTab('bizview');
        break;
      case 'support_listening':
        setHelpView({ screen: 'closed' });
        setAskMode('closed');
        setResolverCaseId(null);
        setSelectedThreadContext(null);
        setActiveTab('transaction');
        break;
      case 'ask_anything':
        setHelpView({ screen: 'closed' });
        setResolverCaseId(null);
        setSelectedThreadContext(null);
        setActiveTab('bizview');
        setAskMode('half');
        break;
    }
  }, []);

  const startTour = useCallback(() => {
    if (hasOverlay || activeTab !== 'bizview') {
      showNotice(
        ext.notices.returnTo.replace('{screen}', getLocalizedScreenLabel('bizview', language))
      );
      return;
    }
    tourSnapshotRef.current = {
      activeTab,
      helpView,
      askMode,
      cyberSheetOpen,
      notificationsOpen,
      selectedThreadContext,
      scrollY: window.scrollY,
      resolverCaseId,
      closingPersonaId,
      closingSheetTab,
      whatsappPreviewOpen,
      connectedSheetOpen,
      crossSellScenario,
      supportDraftUnresolved,
      cyberCooldownActive,
      cyberDismissCount,
      cyberImpressionCount,
    };
    setTourStepIndex(0);
    setTourViewMode('step');
    applyTourStep(0);
    startTourAudioOnGesture();
  }, [
    hasOverlay,
    activeTab,
    helpView,
    askMode,
    cyberSheetOpen,
    notificationsOpen,
    selectedThreadContext,
    resolverCaseId,
    closingPersonaId,
    closingSheetTab,
    whatsappPreviewOpen,
    connectedSheetOpen,
    crossSellScenario,
    supportDraftUnresolved,
    cyberCooldownActive,
    cyberDismissCount,
    cyberImpressionCount,
    applyTourStep,
    showNotice,
    startTourAudioOnGesture,
    ext.notices.returnTo,
    language,
  ]);

  const exitTour = useCallback(() => {
    stopTourAudioImmediately();
    const snapshot = tourSnapshotRef.current;
    tourSnapshotRef.current = null;
    setTourStepIndex(null);
    setTourViewMode('step');
    setWelcomeTourSeen(true);

    if (snapshot) {
      setActiveTab(snapshot.activeTab);
      setHelpView(snapshot.helpView);
      setAskMode(snapshot.askMode);
      setCyberSheetOpen(snapshot.cyberSheetOpen);
      setNotificationsOpen(snapshot.notificationsOpen);
      setResolverCaseId(snapshot.resolverCaseId);
      setClosingSheetTab(snapshot.closingSheetTab);
      setWhatsappPreviewOpen(snapshot.whatsappPreviewOpen);
      setConnectedSheetOpen(snapshot.connectedSheetOpen);
      setCrossSellScenario(snapshot.crossSellScenario);
      setSupportDraftUnresolved(snapshot.supportDraftUnresolved);
      setCyberCooldownActive(snapshot.cyberCooldownActive);
      setCyberDismissCount(snapshot.cyberDismissCount);
      setCyberImpressionCount(snapshot.cyberImpressionCount);
      window.setTimeout(() => {
        setSelectedThreadContext(snapshot.selectedThreadContext);
        window.scrollTo({ top: snapshot.scrollY, behavior: 'auto' });
      }, 50);
    }
  }, [stopTourAudioImmediately]);

  const handleCompleteTourClosing = useCallback(() => {
    stopTourAudioImmediately();
    tourSnapshotRef.current = null;
    setTourStepIndex(null);
    setTourViewMode('step');
    setWelcomeTourSeen(true);
    setHelpView({ screen: 'closed' });
    setAskMode('closed');
    setResolverCaseId(null);
    setSelectedThreadContext(null);
    setCyberSheetOpen(false);
    setClosingSheetTab(null);
    setWhatsappPreviewOpen(false);
    setConnectedSheetOpen(false);
    setNotificationsOpen(false);
    setActiveTab('bizview');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [stopTourAudioImmediately]);

  // Transition exactly once from the startup welcome screen directly into Step 1 on BizView
  const handleStartupWelcomeComplete = useCallback(() => {
    if (hasCompletedStartupRef.current) return;
    hasCompletedStartupRef.current = true;
    // Recover blocked autoplay synchronously if triggered by Skip Intro user gesture
    recoverTourAudioOnGesture();
    setShowStartupWelcome(false);
    tourSnapshotRef.current = {
      activeTab: 'bizview',
      helpView: { screen: 'closed' },
      askMode: 'closed',
      cyberSheetOpen: false,
      notificationsOpen: false,
      selectedThreadContext: null,
      scrollY: 0,
      resolverCaseId: null,
      closingPersonaId,
      closingSheetTab: null,
      whatsappPreviewOpen: false,
      connectedSheetOpen: false,
      crossSellScenario,
      supportDraftUnresolved,
      cyberCooldownActive,
      cyberDismissCount,
      cyberImpressionCount,
    };
    setTourStepIndex(0);
    setTourViewMode('step');
    applyTourStep(0);
  }, [
    closingPersonaId,
    crossSellScenario,
    supportDraftUnresolved,
    cyberCooldownActive,
    cyberDismissCount,
    cyberImpressionCount,
    applyTourStep,
    recoverTourAudioOnGesture,
  ]);

  const handleTourNext = useCallback(() => {
    if (tourStepIndex === null) return;
    if (tourStepIndex >= TOUR_STEPS.length - 1) {
      setAskMode('closed');
      setHelpView({ screen: 'closed' });
      setResolverCaseId(null);
      setTourViewMode('closing');
      return;
    }
    const nextIndex = tourStepIndex + 1;
    setTourStepIndex(nextIndex);
    applyTourStep(nextIndex);
  }, [tourStepIndex, applyTourStep]);

  const handleTourFinish = useCallback(() => {
    setAskMode('closed');
    setHelpView({ screen: 'closed' });
    setResolverCaseId(null);
    setSelectedThreadContext(null);
    setActiveTab('bizview');
    setTourViewMode('closing');
  }, []);

  const handleTourBack = useCallback(() => {
    if (tourStepIndex === null || tourStepIndex <= 0) return;
    const prevIndex = tourStepIndex - 1;
    setTourStepIndex(prevIndex);
    applyTourStep(prevIndex);
  }, [tourStepIndex, applyTourStep]);

  // Lock body scroll and handle Escape cleanly (closing topmost overlay first)
  useEffect(() => {
    if (!hasOverlay) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (whatsappPreviewOpen) {
          setWhatsappPreviewOpen(false);
        } else if (isTourActive) {
          return;
        } else if (notificationsOpen) {
          setNotificationsOpen(false);
        } else if (connectedSheetOpen) {
          setConnectedSheetOpen(false);
        } else if (closingSheetTab !== null) {
          setClosingSheetTab(null);
        } else if (cyberSheetOpen) {
          closeCyberInsuranceJourney();
        } else if (askMode !== 'closed') {
          setAskMode('closed');
        } else if (helpView.screen === 'requests') {
          setHelpView({ screen: 'landing' });
        } else if (helpView.screen === 'reports' && helpView.fromLanding) {
          setHelpView({ screen: 'landing' });
        } else {
          setHelpView({ screen: 'closed' });
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    hasOverlay,
    isTourActive,
    whatsappPreviewOpen,
    notificationsOpen,
    connectedSheetOpen,
    closingSheetTab,
    cyberSheetOpen,
    closeCyberInsuranceJourney,
    askMode,
    helpView,
  ]);

  const assistantContext = useMemo(
    () => getScreenAssistantContext(activeTab, activeScreen, language),
    [activeTab, activeScreen, language]
  );

  const handleSendQuery = useCallback(
    (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      const targetContext = viewingContextId;
      const targetTab: NavTabId = activeTab;
      const resolved = resolveAskVyaparQuery(
        trimmed,
        targetTab,
        targetContext,
        crossSellDecision,
        activeConnectedContext,
        CLOSING_PERSONAS[closingPersonaId].shortLabel,
        activeThreadMessages,
        resolverCaseId,
        language
      );
      const timeLabel = 'Session';
      const userId = `msg-${++messageIdRef.current}`;
      const replyId = `msg-${++messageIdRef.current}`;

      setConversationsByContext((prev) => {
        const existing = prev[targetContext] ?? [];
        return {
          ...prev,
          [targetContext]: [
            ...existing,
            {
              id: userId,
              role: 'user',
              text: trimmed,
              timestamp: timeLabel,
            },
            {
              id: replyId,
              role: 'assistant',
              text: resolved.text,
              datasetTag: resolved.datasetTag,
              bullets: resolved.bullets,
              actions: resolved.actions,
              recommendationCard: resolved.recommendationCard,
              externalLink: resolved.externalLink,
              timestamp: timeLabel,
            },
          ],
        };
      });
    },
    [
      activeTab,
      viewingContextId,
      crossSellDecision,
      activeConnectedContext,
      closingPersonaId,
      activeThreadMessages,
      resolverCaseId,
      language,
    ]
  );

  const handleAskAboutInsuranceFromHelp = useCallback(() => {
    const query =
      language === 'en'
        ? 'Tell me about Cyber Insurance and Dukandar Suraksha'
        : `${ext.recommendations.cyber_insurance.title} & ${ext.recommendations.dukandar_suraksha.title}`;
    const targetContext: ActiveScreenContextId = 'help_landing';
    const existing = conversationsByContext[targetContext] ?? [];
    const resolved = resolveAskVyaparQuery(
      query,
      activeTab,
      targetContext,
      crossSellDecision,
      activeConnectedContext,
      CLOSING_PERSONAS[closingPersonaId].shortLabel,
      existing,
      null,
      language
    );
    const timeLabel = 'Session';
    const userId = `msg-${++messageIdRef.current}`;
    const replyId = `msg-${++messageIdRef.current}`;

    setSelectedThreadContext(null);
    setResolverCaseId(null);
    setConversationsByContext((prev) => ({
      ...prev,
      [targetContext]: [
        ...(prev[targetContext] ?? []),
        { id: userId, role: 'user', text: query, timestamp: timeLabel },
        {
          id: replyId,
          role: 'assistant',
          text: resolved.text,
          datasetTag: resolved.datasetTag,
          bullets: resolved.bullets,
          actions: resolved.actions,
          recommendationCard: resolved.recommendationCard,
          externalLink: resolved.externalLink,
          timestamp: timeLabel,
        },
      ],
    }));
    setAskMode('half');
  }, [
    activeTab,
    conversationsByContext,
    crossSellDecision,
    activeConnectedContext,
    closingPersonaId,
    language,
    ext.recommendations.cyber_insurance.title,
    ext.recommendations.dukandar_suraksha.title,
  ]);

  const handleAskAction = useCallback(
    (actionId: AskVyaparActionId) => {
      switch (actionId) {
        case 'download_transaction_report_csv': {
          triggerTransactionReportDownload();
          showNotice(ext.notices.reportDownloaded);
          break;
        }
        case 'download_settlement_report':
          showNotice(ext.reportsArticle.unavailableBody);
          break;
        case 'open_cyber_insurance':
          openCyberInsuranceJourney('ask_vyapar');
          break;
        case 'explore_pos_info':
          showNotice(ext.helpExt.unavailableNotice);
          break;
        case 'explore_soundbox_info':
          showNotice(ext.helpExt.unavailableNotice);
          break;
        case 'explore_sms_pay_info':
          showNotice(ext.helpExt.unavailableNotice);
          break;
        case 'explore_overdraft_info':
          showNotice(ext.helpExt.unavailableNotice);
          break;
        case 'explore_vendor_payments':
        case 'open_connected_context':
          setAskMode('closed');
          setHelpView({ screen: 'closed' });
          setActiveTab('bizview');
          setConnectedSheetOpen(true);
          break;
        case 'inspect_case_a':
          setAskMode('closed');
          setHelpView({ screen: 'closed' });
          setActiveTab('transaction');
          break;
        case 'inspect_case_b':
          setAskMode('closed');
          setHelpView({ screen: 'closed' });
          setActiveTab('settlements');
          break;
        case 'open_support_draft_case_a':
          openSupportDraft('case_a', activeTab);
          break;
        case 'open_support_draft_case_b':
          openSupportDraft('case_b', activeTab);
          break;
        case 'open_help_landing':
          setAskMode('closed');
          setHelpView({ screen: 'landing' });
          break;
        case 'open_help_reports':
          setAskMode('closed');
          setHelpView({
            screen: 'reports',
            fromLanding: helpView.screen === 'landing',
          });
          break;
        case 'open_grow_business':
          setAskMode('closed');
          setHelpView({ screen: 'closed' });
          setActiveTab('bizview');
          window.setTimeout(() => {
            document
              .getElementById('grow-your-business')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
          break;
      }
    },
    [
      activeTab,
      helpView.screen,
      openCyberInsuranceJourney,
      openSupportDraft,
      showNotice,
      ext.notices.reportDownloaded,
      ext.reportsArticle.unavailableBody,
      ext.helpExt.unavailableNotice,
    ]
  );

  const getOriginTabLabel = (tabId: NavTabId) => {
    const label = getLocalizedScreenLabel(tabId, language);
    return ext.notices.returnTo.replace('{screen}', label);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'bizview':
        return (
          <BizView
            crossSellDecision={crossSellDecision}
            scenarioId={crossSellScenario}
            hasRuntimeSupportDraft={hasSavedDraftSuppression}
            caseAUnresolved={issueWorkflow.caseAUnresolved}
            caseBUnresolved={issueWorkflow.caseBUnresolved}
            onSelectScenario={handleSelectScenario}
            onOpenCyberInsurance={() => openCyberInsuranceJourney('grow_business')}
            onOpenReportsGuide={() => setHelpView({ screen: 'reports', fromLanding: false })}
            onSelectTab={setActiveTab}
            onActionNotice={showNotice}
            onStartTour={!isTourActive ? startTour : undefined}
            closingPersonaId={closingPersonaId}
            closingSchedule={closingSchedule}
            reviewedStaffIds={reviewedStaffIds}
            onSelectClosingPersona={() => undefined}
            onOpenClosingSummary={() => setClosingSheetTab('summary')}
            onOpenClosingSchedule={() => setClosingSheetTab('schedule')}
            onOpenWhatsAppPreview={() => setWhatsappPreviewOpen(true)}
            confirmedConnectedContext={activeConnectedContext}
            onOpenConnectedContext={() => setConnectedSheetOpen(true)}
            onResolveIssue={(caseId) => openContextualResolver(caseId)}
            dismissCount={cyberDismissCount}
            cooldownActive={cyberCooldownActive}
            onOpenMatrix={() => undefined}
            onResetCrossSell={handleResetCrossSell}
          />
        );
      case 'transaction':
        return (
          <TransactionView
            onOpenBizView={() => setActiveTab('bizview')}
            onOpenSupportDraft={() => openSupportDraft('case_a', 'transaction')}
            onOpenResolver={() => openContextualResolver('case_a')}
          />
        );
      case 'settlements':
        return (
          <SettlementsView
            onOpenBizView={() => setActiveTab('bizview')}
            onOpenSupportDraft={() => openSupportDraft('case_b', 'settlements')}
            onOpenResolver={() => openContextualResolver('case_b')}
          />
        );
      case 'payments':
      case 'profile':
        return (
          <TabPlaceholder
            tabId={activeTab}
            onResetAllData={activeTab === 'profile' ? handleResetAllSavedData : undefined}
          />
        );
    }
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onHelpClick={() => setHelpView({ screen: 'landing' })}
        onNotificationsClick={() => setNotificationsOpen(true)}
        onPreviousDateClick={() => showNotice(t.placeholders.noLiveActions)}
        onAskVyaparClick={openAskVyapar}
        noticeMessage={!hasOverlay ? noticeMessage : null}
      >
        {renderContent()}
      </AppShell>

      {helpView.screen === 'landing' && (
        <HelpLandingView
          onBack={() => setHelpView({ screen: 'closed' })}
          onOpenReports={() => setHelpView({ screen: 'reports', fromLanding: true })}
          onOpenAskVyapar={openAskVyapar}
          onActionNotice={showNotice}
          onOpenCaseAResolver={() => openContextualResolver('case_a')}
          onOpenCaseBResolver={() => openContextualResolver('case_b')}
          onAskAboutInsurance={handleAskAboutInsuranceFromHelp}
          onOpenSavedRequests={() => setHelpView({ screen: 'requests' })}
          savedRequestCount={savedLocalRequests.length}
        />
      )}

      {helpView.screen === 'requests' && (
        <SavedRequestsView
          requests={startedLocalRequests}
          caseAUnresolved={!issueWorkflow.caseAResolvedLocally}
          caseBUnresolved={!issueWorkflow.caseBResolvedLocally}
          onOpenRequest={(caseId) =>
            openSupportDraft(
              caseId,
              caseId === 'case_a' ? 'transaction' : 'settlements',
              { returnToRequests: true }
            )
          }
          onCloseLocalPreview={handleCloseLocalPreview}
          onBack={() => setHelpView({ screen: 'landing' })}
        />
      )}

      {helpView.screen === 'reports' && (
        <HelpReportsArticleView
          onBack={() =>
            helpView.fromLanding
              ? setHelpView({ screen: 'landing' })
              : setHelpView({ screen: 'closed' })
          }
          onOpenAskVyapar={openAskVyapar}
          onActionNotice={showNotice}
        />
      )}

      {helpView.screen === 'draft' && (
        <SupportDraftView
          caseId={helpView.caseId}
          returnLabel={
            helpView.returnToRequests
              ? ext.notices.returnTo.replace('{screen}', ext.notices.openRequestsLabel)
              : getOriginTabLabel(helpView.originTab)
          }
          note={issueWorkflow.requests[helpView.caseId].note}
          onChangeNote={(nextNote) =>
            handleChangeSupportNote(helpView.caseId, nextNote)
          }
          initialConfirmed={issueWorkflow.requests[helpView.caseId].savedLocally}
          onConfirmDraft={handleConfirmSupportDraft}
          onCloseLocalPreview={handleCloseLocalPreview}
          onOpenSavedRequests={() => setHelpView({ screen: 'requests' })}
          onBack={() => {
            if (helpView.returnToRequests) {
              setHelpView({ screen: 'requests' });
              return;
            }
            const origin = helpView.originTab;
            setHelpView({ screen: 'closed' });
            setActiveTab(origin);
          }}
          onOpenAskVyapar={openAskVyapar}
        />
      )}

      {cyberSheetOpen && (
        <CyberInsuranceDetailSheet
          recommendation={
            crossSellDecision.recommendation?.id === 'cyber_insurance'
              ? crossSellDecision.recommendation
              : CYBER_INSURANCE_RECOMMENDATION
          }
          origin={cyberJourneyOrigin}
          canReturnToAskVyapar={cyberReturnAskMode !== 'closed'}
          step={cyberJourney.step}
          draft={cyberJourney.draft}
          consentChecked={cyberJourney.consentChecked}
          onStepChange={(step) =>
            setCyberJourney((prev) => ({ ...prev, step }))
          }
          onDraftChange={(draft) =>
            setCyberJourney((prev) => ({ ...prev, draft }))
          }
          onConsentChange={(consentChecked) =>
            setCyberJourney((prev) => ({ ...prev, consentChecked }))
          }
          onClose={closeCyberInsuranceJourney}
          onReturnToGrowBusiness={returnToGrowBusinessFromJourney}
          onReturnToAskVyapar={
            cyberReturnAskMode !== 'closed'
              ? closeCyberInsuranceJourney
              : undefined
          }
        />
      )}

      {askMode === 'half' && (
        <AskVyaparHalfSheet
          context={assistantContext}
          viewingContextId={viewingContextId}
          messages={activeThreadMessages}
          previousConversations={previousConversations}
          onSelectConversation={setSelectedThreadContext}
          onSendQuery={handleSendQuery}
          onAction={handleAskAction}
          onExpand={() => setAskMode('full')}
          onClose={() => {
            setResolverCaseId(null);
            setAskMode('closed');
          }}
          resolverCaseId={resolverCaseId}
          resolverDraftConfirmed={
            resolverCaseId ? issueWorkflow.requests[resolverCaseId].savedLocally : false
          }
          tourSuggestedPrompts={
            isTourActive &&
            tourViewMode === 'step' &&
            !resolverCaseId &&
            activeTourStep?.id === 'ask_anything'
              ? language === 'en'
                ? TOUR_GENERAL_PROMPTS
                : [
                    t.askVyapar.suggestions.pendingPayments,
                    t.askVyapar.suggestions.explainSettlement,
                    t.askVyapar.suggestions.summariseCollections,
                  ]
              : undefined
          }
          tourTakeawayLine={
            isTourActive &&
            tourViewMode === 'step' &&
            !resolverCaseId &&
            activeTourStep?.id === 'ask_anything'
              ? language === 'en'
                ? TOUR_GENERAL_TAKEAWAY
                : t.tour.steps.ask_anything.body
              : undefined
          }
          onPrepareSupportRequest={(caseId) => {
            openSupportDraft(
              caseId,
              caseId === 'case_a' ? 'transaction' : 'settlements'
            );
          }}
        />
      )}

      {askMode === 'full' && (
        <AskVyaparFullScreen
          context={assistantContext}
          viewingContextId={viewingContextId}
          messages={activeThreadMessages}
          previousConversations={previousConversations}
          onSelectConversation={setSelectedThreadContext}
          onSendQuery={handleSendQuery}
          onAction={handleAskAction}
          onBackToHalfSheet={() => setAskMode('half')}
          onClose={() => setAskMode('closed')}
          onActionNotice={showNotice}
        />
      )}

      {/* Stage 7.2B — Embedded Vernacular Daily Closing Sheet */}
      {closingSheetTab !== null && (
        <DailyClosingSheet
          initialTab={closingSheetTab}
          personaId={closingPersonaId}
          schedule={closingSchedule}
          reviewedStaffIds={reviewedStaffIds}
          onToggleStaffReviewed={handleToggleStaffReviewed}
          onUpdateSchedule={setClosingSchedule}
          onSaveSchedule={handleSaveClosingSchedule}
          onOpenWhatsAppPreview={() => {
            setClosingSheetTab(null);
            setWhatsappPreviewOpen(true);
          }}
          confirmedContext={activeConnectedContext}
          onOpenConnectedContext={() => {
            setClosingSheetTab(null);
            setConnectedSheetOpen(true);
          }}
          onClose={() => setClosingSheetTab(null)}
        />
      )}

      {/* Stage 7.2C — Embedded Connected Business Context Sheet */}
      {connectedSheetOpen && (
        <ConnectedContextSheet
          personaId={closingPersonaId}
          confirmedContext={activeConnectedContext}
          onConfirmContext={handleConfirmConnectedContext}
          onDisconnectContext={handleDisconnectConnectedContext}
          onClose={() => setConnectedSheetOpen(false)}
        />
      )}

      {/* Stage 7.2B — Simulated WhatsApp Closing Notification Preview */}
      {whatsappPreviewOpen && (
        <WhatsAppNotificationPreview
          personaId={closingPersonaId}
          schedule={closingSchedule}
          onOpenClosingSummary={handleOpenClosingFromWhatsApp}
          onClose={() => setWhatsappPreviewOpen(false)}
        />
      )}

      {/* Merchant Notifications Sheet derived strictly from existing app state */}
      {notificationsOpen && (
        <NotificationsSheet
          personaId={closingPersonaId}
          closingSchedule={closingSchedule}
          caseAUnresolved={!issueWorkflow.caseAResolvedLocally}
          caseBUnresolved={!issueWorkflow.caseBResolvedLocally}
          savedRequests={savedLocalRequests}
          confirmedConnectedContext={activeConnectedContext}
          onOpenTransaction={() => {
            setNotificationsOpen(false);
            setHelpView({ screen: 'closed' });
            setActiveTab('transaction');
          }}
          onOpenSettlements={() => {
            setNotificationsOpen(false);
            setHelpView({ screen: 'closed' });
            setActiveTab('settlements');
          }}
          onOpenClosingSummary={() => {
            setNotificationsOpen(false);
            setHelpView({ screen: 'closed' });
            setActiveTab('bizview');
            setClosingSheetTab('summary');
          }}
          onOpenConnectedContext={() => {
            setNotificationsOpen(false);
            setHelpView({ screen: 'closed' });
            setActiveTab('bizview');
            setConnectedSheetOpen(true);
          }}
          onOpenSavedRequest={(caseId) => {
            setNotificationsOpen(false);
            openSupportDraft(
              caseId,
              caseId === 'case_a' ? 'transaction' : 'settlements',
              { returnToRequests: true }
            );
          }}
          onClose={() => setNotificationsOpen(false)}
        />
      )}

      {/* Fresh application-launch welcome screen — independent of GuidedTourOverlay */}
      {showStartupWelcome && (
        <TourOpeningScreen onComplete={handleStartupWelcomeComplete} />
      )}

      {/* Guided tour overlay — warm six-step journey & closing HDFC welcome */}
      {!showStartupWelcome && isTourActive && tourStepIndex !== null && (
        <GuidedTourOverlay
          mode={tourViewMode}
          step={activeTourStep}
          stepIndex={tourStepIndex}
          transitionKey={tourTransitionKey}
          currentScreenKey={activeScreen}
          askMode={askMode}
          helpScreen={helpView.screen}
          closingSheetOpen={closingSheetTab !== null}
          isSubOverlayOpen={whatsappPreviewOpen || cyberSheetOpen}
          audioStatus={tourAudioStatus}
          onToggleAudio={toggleTourAudio}
          onRetryAudioIfBlocked={recoverTourAudioOnGesture}
          onStopAudio={stopTourAudioImmediately}
          onBack={handleTourBack}
          onNext={handleTourNext}
          onSkip={exitTour}
          onFinish={handleTourFinish}
          onCompleteClosing={handleCompleteTourClosing}
          onExploreVideoCyberInsurance={() => {
            setCyberJourneyOrigin('grow_business');
            setCyberReturnAskMode('closed');
            setCyberSheetOpen(true);
          }}
        />
      )}

      {/* Keep transient notices visible above open Help, Support, or Ask Vyapar overlays */}
      {hasOverlay && noticeMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center px-4"
        >
          <div className="max-w-[420px] rounded-xl bg-[#1A1F2C]/95 px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-lg">
            {noticeMessage}
          </div>
        </div>
      )}
    </>
  );
}
