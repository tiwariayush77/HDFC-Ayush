import type { SuppressionDisplayKey } from '../utils/crossSellEngine';
import type { RecommendationId } from '../data/recommendations';
import type { VyaparIntentId } from '../data/vyaparKnowledge';
import type { LanguageCode } from './types';

export interface SuppressionCopy {
  heading: string;
  body: string;
}

export interface LocalizedRecommendation {
  title: string;
  badgeLabel: string;
  observedDescription: string;
  relevanceLabel: string;
  nextActionHint: string;
  optionalSummary: string;
  ctaLabel: string;
  limitationNote: string;
}

export interface LocalizedAskIntentEntry {
  topic: string;
  text: string;
  bullets?: string[];
  altText?: string;
}

export interface TranslationExtension {
  suppression: Record<SuppressionDisplayKey, SuppressionCopy>;
  recommendations: Record<RecommendationId, LocalizedRecommendation>;
  caseMeta: {
    caseA: {
      classification: string;
      summaryStatus: string;
      merchantImplication: string;
      steps: {
        initiatedLabel: string;
        initiatedDetail: string;
        debitedLabel: string;
        debitedDetail: string;
        acquirerLabel: string;
        acquirerDetail: string;
        settlementLabel: string;
        settlementDetail: string;
      };
    };
    caseB: {
      classification: string;
      summaryStatus: string;
      merchantImplication: string;
    };
  };
  tracker: {
    heading: string;
    referencePrefix: string;
    statusPrefix: string;
    recorded: string;
    notMatched: string;
    pendingConfirmation: string;
    whatToDoNext: string;
    guidance: string;
    prepareSupportCta: string;
    supportSavedNotice: string;
  };
  reconciliation: {
    heading: string;
    subtitle: string;
    grossSales: string;
    verifiedProcessing: string;
    verifiedGst: string;
    expectedNet: string;
    bankCredit: string;
    unmatchedGap: string;
    formulaHeading: string;
    line1: string;
    line2: string;
    line3: string;
    disclaimer: string;
    prepareSupportCta: string;
  };
  resolver: {
    heading: string;
    caseABadge: string;
    caseBBadge: string;
    inspectRecord: string;
    prepareSupport: string;
    viewSavedRequest: string;
  };
  activityFeed: {
    heading: string;
    pendingUpiTitle: string;
    pendingUpiSub: string;
    settlementDiffTitle: string;
    settlementDiffSub: string;
    supplierDueTitle: string;
    supplierDueSub: string;
    savedRequestBadge: string;
    reviewCta: string;
  };
  closingExt: {
    languages: Record<LanguageCode, string>;
    schedulePresets: {
      p8pm: string;
      p9pm: string;
      p10pm: string;
    };
    personas: {
      solo_pharmacy: {
        shortLabel: string;
        roleSummary: string;
        pendingAlert: string;
        closingMessage: string;
        supplierVendor: string;
        supplierNote: string;
      };
      multi_staff_hardware: {
        shortLabel: string;
        roleSummary: string;
        pendingAlert: string;
        closingMessage: string;
      };
    };
    sheet: {
      title: string;
      subtitle: string;
      closeAria: string;
      businessProfileLabel: string;
      summaryTab: string;
      scheduleTab: string;
      previewTab: string;
      totalCollected: string;
      upiCollections: string;
      cardCollections: string;
      separateNote: string;
      counterChecklistTitle: string;
      counterPending: string;
      counterChecked: string;
      markReviewed: string;
      reviewed: string;
      transactionsSuffix: string;
      supplierReminderTitle: string;
      addConnectedContextCta: string;
      manageConnectedContextCta: string;
      chooseLanguageLabel: string;
      chooseLanguageHint: string;
      closingTimeLabel: string;
      pendingOnlyLabel: string;
      pendingOnlySub: string;
      staffBreakdownLabel: string;
      staffBreakdownSub: string;
      saveScheduleCta: string;
      savedSchedulePrefix: string;
      whatsappNotConnected: string;
      doneCta: string;
    };
    whatsapp: {
      headerTitle: string;
      headerSubtitle: string;
      previewBadge: string;
      sampleTime: string;
      notConnectedDisclosure: string;
      staffSummaryHeading: string;
      supplierLine: string;
      pendingCheckLine: string;
      languageBadgePrefix: string;
    };
  };
  connectedContext: {
    title: string;
    subtitle: string;
    closeAria: string;
    introNote: string;
    sourceUploadTitle: string;
    sourceUploadSub: string;
    sourceKhatabookTitle: string;
    sourceKhatabookSub: string;
    sourceAccountingTitle: string;
    sourceAccountingSub: string;
    chooseSampleFile: string;
    confirmAddCta: string;
    removeContextCta: string;
    addedBadge: string;
    savedHeading: string;
    supplierLabel: string;
    amountLabel: string;
    dueDateLabel: string;
    sourceLabel: string;
    notConnectedNote: string;
    noPaymentNote: string;
    doneCta: string;
    selectFileNotice: string;
    addedNotice: string;
    removedNotice: string;
  };
  supportDraft: {
    backAria: string;
    headingCaseA: string;
    headingCaseB: string;
    localOnlyBanner: string;
    recordSummaryTitle: string;
    referenceLabel: string;
    amountLabel: string;
    dateLabel: string;
    issueTypeLabel: string;
    issueTypeCaseA: string;
    issueTypeCaseB: string;
    currentStatusLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    saveLocallyCta: string;
    viewSavedRequestsCta: string;
    savedSuccessTitle: string;
    savedSuccessBody: string;
    submissionStatusValue: string;
    issueStatusCaseA: string;
    issueStatusCaseB: string;
    issueStatusClosedPreview: string;
    markClosedPreviewCta: string;
    reopenPreviewCta: string;
    cancelDraftCta: string;
    notSubmittedHint: string;
    askVyaparAboutDraft: string;
  };
  savedRequests: {
    backAria: string;
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    submissionStatusLabel: string;
    savedOnDevice: string;
    notSentToBank: string;
    issueStatusLabel: string;
    issuePaymentNeedsAttention: string;
    issueSettlementNeedsAttention: string;
    issueClosedPreview: string;
    notePrefix: string;
    openDraftCta: string;
    reviewRecordCta: string;
    closePreviewCta: string;
    reopenPreviewCta: string;
    localOnlyFooter: string;
    returnToHelpCta: string;
  };
  reportsArticle: {
    backAria: string;
    title: string;
    subtitle: string;
    stepsHeading: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
    availableNowHeading: string;
    sampleReportBody: string;
    downloadSampleCta: string;
    unavailableHeading: string;
    unavailableBody: string;
    askVyaparCta: string;
  };
  helpExt: {
    directMatchLabel: string;
    emptyHeading: string;
    emptyBody: string;
    tryReportCta: string;
    unavailableNotice: string;
    reportTitle: string;
    reportDesc: string;
    ticketHistorySub: string;
    askForTopic: string;
  };
  cyberJourney: {
    headerTitle: string;
    stepOf: string;
    closeAria: string;
    originLabel: string;
    optionalBadge: string;
    previewOnlyNotice: string;
    noPaymentNotice: string;
    step1Title: string;
    step1Subtitle: string;
    step1HighlightsTitle: string;
    highlight1: string;
    highlight2: string;
    highlight3: string;
    highlight4: string;
    externalInfoLink: string;
    step1PrimaryCta: string;
    step2Title: string;
    step2Subtitle: string;
    businessNameLabel: string;
    businessCategoryLabel: string;
    contactNameLabel: string;
    contactMobileLabel: string;
    cityLabel: string;
    pinCodeLabel: string;
    validationBusinessName: string;
    validationContactName: string;
    validationMobile: string;
    validationCity: string;
    validationPin: string;
    categories: {
      pharmacy: string;
      grocery: string;
      hardware: string;
      apparel: string;
      electronics: string;
      other: string;
    };
    step2PrimaryCta: string;
    step3Title: string;
    step3Subtitle: string;
    protectionArea1: string;
    protectionArea2: string;
    protectionArea3: string;
    protectionArea4: string;
    illustrativeNote: string;
    step3PrimaryCta: string;
    step4Title: string;
    step4Subtitle: string;
    reviewSummaryTitle: string;
    consentLabel: string;
    consentError: string;
    step4PrimaryCta: string;
    step5Title: string;
    step5Subtitle: string;
    partnerPreviewNote: string;
    whatWouldHappenTitle: string;
    nextStep1: string;
    nextStep2: string;
    nextStep3: string;
    step5PrimaryCta: string;
    step6Title: string;
    step6Subtitle: string;
    step6StatusBadge: string;
    step6SummaryBody: string;
    step6RestartCta: string;
    step6DoneCta: string;
    askVyaparLink: string;
    dismissCta: string;
  };
  notices: {
    returnTo: string;
    conversationHeading: string;
    noPreviousConversations: string;
    reportDownloaded: string;
    supportSavedLocal: string;
    supportClosedLocal: string;
    supportReopenedLocal: string;
    issueResolvedLocal: string;
    issueReopenedLocal: string;
    closingSaved: string;
    cyberDismissed: string;
    cyberCompleted: string;
    dataResetDone: string;
    tourCompleted: string;
    tourSkipped: string;
    supplierAdded: string;
    supplierRemoved: string;
    crossSellReset: string;
    openRequestsLabel: string;
    screenLabels: {
      bizview: string;
      transaction: string;
      settlements: string;
      payments: string;
      profile: string;
      help_landing: string;
      help_reports: string;
      support_draft_case_a: string;
      support_draft_case_b: string;
    };
  };
  askEngine: {
    emptyPrompt: string;
    clarification: string;
    pausedSuffix: string;
    directReportCard: {
      label: string;
      title: string;
      whyRelevant: string;
      outcome: string;
      ctaLabel: string;
    };
    cyberCard: {
      label: string;
      title: string;
      whyRelevant: string;
      outcome: string;
      ctaLabel: string;
    };
    cyberExternalLinkLabel: string;
    reportSteps: string[];
    actions: {
      openHelpLanding: string;
      openHelpReports: string;
      openConnectedContext: string;
      reviewSupplierDetails: string;
      addSupplierBill: string;
      returnToTransaction: string;
      viewPaymentStatus: string;
      prepareSupportRequest: string;
      returnToSettlement: string;
      reviewSettlement: string;
      requestForCaseA: string;
      requestForCaseB: string;
    };
    intents: Record<VyaparIntentId, LocalizedAskIntentEntry>;
    dynamic: {
      vendorWithContext: string;
      vendorWithoutContext: string;
      supplierWithContext: string;
      supplierBullets: {
        supplier: string;
        amount: string;
        dueDate: string;
        source: string;
      };
      reportCustom: string;
      reportContents: string;
      draftCaseA: string;
      draftCaseB: string;
      followThroughWithRef: string;
    };
  };
}
