export type LanguageCode =
  | 'en'
  | 'bn'
  | 'gu'
  | 'hi'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'pa'
  | 'ta';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishName: string;
  bcp47: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', bcp47: 'en-IN' },
  { code: 'bn', nativeLabel: 'বাংলা', englishName: 'Bengali', bcp47: 'bn-IN' },
  { code: 'gu', nativeLabel: 'ગુજરાતી', englishName: 'Gujarati', bcp47: 'gu-IN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', bcp47: 'hi-IN' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishName: 'Kannada', bcp47: 'kn-IN' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishName: 'Malayalam', bcp47: 'ml-IN' },
  { code: 'mr', nativeLabel: 'मराठी', englishName: 'Marathi', bcp47: 'mr-IN' },
  { code: 'pa', nativeLabel: 'ਪੰਜਾਬੀ', englishName: 'Punjabi', bcp47: 'pa-IN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', bcp47: 'ta-IN' },
] as const;

export const DEFAULT_LANGUAGE: LanguageCode = 'en';
export const LANGUAGE_STORAGE_KEY = 'smarthub_vyapar_language_v1';

export interface TranslationBundle {
  header: {
    locationsLabel: string;
    helpAria: string;
    notificationsAria: string;
    selectLanguageAria: string;
    languageMenuTitle: string;
    selectedBadge: string;
    closeLanguageMenu: string;
  };
  nav: {
    primaryAria: string;
    bizview: string;
    transaction: string;
    payments: string;
    settlements: string;
    profile: string;
  };
  dateSelector: {
    groupAria: string;
    previousAria: string;
    nextAria: string;
  };
  common: {
    close: string;
    back: string;
    next: string;
    continue: string;
    cancel: string;
    finish: string;
    explore: string;
    viewDetails: string;
    askVyapar: string;
    reset: string;
    confirmReset: string;
    goToTop: string;
    unavailable: string;
    csvReady: string;
  };
  bizview: {
    bandOneAria: string;
    bannerLine1: string;
    bannerLine2: string;
    bannerCta: string;
    bannerNotice: string;
    tnc: string;
    totalSales: string;
    noOfTransactions: string;
    saleAmount: string;
    settlement: string;
    salesLabel: string;
    includesTip: string;
    deductions: string;
    settledAmount: string;
    howCalculated: string;
    calcExplanation: string;
    payLaterDues: string;
    orderAndRequest: string;
    orderQr: string;
    orderSoundbox: string;
    orderMore: string;
    orderUnavailableNotice: string;
    reports: string;
    reportsSubtitle: string;
    reportTransaction: string;
    reportSettlement: string;
    reportMpr: string;
    customReportsUnavailable: string;
    reportDownloadedNotice: string;
    shopBannerTitle: string;
    shopBannerSubtitle: string;
    shopBannerNotice: string;
    growYourBusiness: string;
    whyThisAppears: string;
    reviewSupplierDetails: string;
    recommendationsPaused: string;
    reviewPendingPayment: string;
    reviewSettlementDiff: string;
    promoHiddenNote: string;
    rewardZone: string;
    rewardsNotice: string;
    knowYourCustomer: string;
    zeroOffers: string;
    currentlyActive: string;
    offersNotice: string;
    marketingPostsTitle: string;
    marketingPostsNotice: string;
    fullJourneyUnavailable: string;
    cyberBadge: string;
    cyberDesc: string;
    cyberRelevance: string;
    cyberNextHint: string;
    cyberCta: string;
    suppressedPendingNotice: string;
  };
  closing: {
    sectionAria: string;
    title: string;
    separateFromBaseline: string;
    todayCollection: string;
    upiLabel: string;
    cardLabel: string;
    counterCheckPending: string;
    allCountersReviewed: string;
    staffCounters: string;
    supplierDueReminder: string;
    viewSummaryCta: string;
    scheduleCta: string;
    connectedContext: string;
    supplierContextAmount: string;
    previewAlertCta: string;
  };
  transaction: {
    heading: string;
    subtitle: string;
    baselinePrefix: string;
    baselineSummary: string;
    baselineNote: string;
    divider: string;
    amountInvolved: string;
    referenceLabel: string;
    dateTimeLabel: string;
    outletLabel: string;
    paymentModeLabel: string;
    separateNote: string;
    whatThisMeans: string;
    recordedSoFar: string;
    recordedDetail: string;
    stillPending: string;
    pendingDetail: string;
    statusDetailsTitle: string;
    statusDetailsBody: string;
    askVyaparCta: string;
    inspectCta: string;
    prepareSupportCta: string;
    footerNote: string;
  };
  settlements: {
    heading: string;
    subtitle: string;
    baselinePrefix: string;
    baselineSummary: string;
    pendingSettlementLine: string;
    divider: string;
    grossEligibleSales: string;
    bankCreditReceived: string;
    unmatchedAmount: string;
    referenceLabel: string;
    dateLabel: string;
    whatHappenedTitle: string;
    confirmedDeductions: string;
    unmatchedGap: string;
    separateNote: string;
    discrepancyInspection: string;
    askVyaparCta: string;
    inspectCta: string;
    prepareSupportCta: string;
    footerNote: string;
  };
  placeholders: {
    subtitle: string;
    profileDataTitle: string;
    profileDataBody: string;
    resetSavedData: string;
    noLiveActions: string;
  };
  notifications: {
    title: string;
    subtitle: string;
    closeAria: string;
    pendingUpiTitle: string;
    pendingUpiBody: string;
    settlementDiffTitle: string;
    settlementDiffBody: string;
    savedRequestTitle: string;
    savedRequestStatus: string;
    supplierPayableTitle: string;
    supplierPayableDue: string;
    dailyClosingTitle: string;
    dailyClosingBody: string;
    footerNote: string;
  };
  askVyapar: {
    fabLabel: string;
    contextPrefix: string;
    expandAria: string;
    closeAria: string;
    continuingFrom: string;
    currentScreen: string;
    backToScreen: string;
    inputPlaceholder: string;
    sendAria: string;
    suggestedHeading: string;
    previousChats: string;
    suggestions: {
      pendingPayments: string;
      explainSettlement: string;
      summariseCollections: string;
      compareYesterday: string;
      protectFraud: string;
      reportHelp: string;
    };
    screens: {
      bizview: string;
      transaction: string;
      payments: string;
      settlements: string;
      profile: string;
    };
    replies: {
      pendingTitle: string;
      pendingBody: string;
      settlementTitle: string;
      settlementBody: string;
      collectionsTitle: string;
      collectionsBody: string;
      compareTitle: string;
      compareBody: string;
      fraudTitle: string;
      fraudBody: string;
      reportTitle: string;
      reportBody: string;
      defaultNote: string;
    };
    disclaimer: string;
  };
  help: {
    title: string;
    viewTickets: string;
    questionHeading: string;
    searchPlaceholder: string;
    searchAria: string;
    tooShort: string;
    categories: {
      profileTitle: string;
      profileSub: string;
      paymentsTitle: string;
      paymentsSub: string;
      settlementsTitle: string;
      settlementsSub: string;
      reportsTitle: string;
      reportsSub: string;
      posTitle: string;
      posSub: string;
      soundboxTitle: string;
      soundboxSub: string;
    };
    askVyaparCardTitle: string;
    askVyaparCardSub: string;
    noLiveTicketsNotice: string;
  };
  tour: {
    welcomeLockup: string;
    welcomeHeading: string;
    welcomePromise: string;
    welcomeBrandLine: string;
    skipIntro: string;
    stepOf: string;
    skipTour: string;
    soundEnable: string;
    soundMute: string;
    soundBlocked: string;
    soundUnavailable: string;
    exitTourAria: string;
    steps: {
      bizview_glance: { title: string; body: string };
      daily_closing: { title: string; body: string };
      ask_intro: { title: string; body: string };
      ask_demo: { title: string; body: string };
      support_listening: { title: string; body: string };
      ask_anything: { title: string; body: string };
    };
    demo: {
      exampleLabel: string;
      scene1Label: string;
      scene2Label: string;
      scene3Label: string;
      scene4Label: string;
      greeting: string;
      youAsk: string;
      question: string;
      aiUnderstanding: string;
      aiResponse: string;
      cyberTitle: string;
      cyberSubtitle: string;
      cyberCta: string;
      caption: string;
      endingLine: string;
      pause: string;
      play: string;
      watchAgain: string;
      replay: string;
      tapForSound: string;
      narrationUnavailable: string;
      narrationLines: {
        scene1: string;
        scene2: string;
        scene3: string;
        scene4: string;
      };
    };
    closingLine1: string;
    closingLine2: string;
    closingBrandLine: string;
    closingCta: string;
  };
}
