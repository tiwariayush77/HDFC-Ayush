import type { TranslationExtension } from '../extensionTypes';

export const EN_EXTENSION: TranslationExtension = {
  suppression: {
    open_support_request: {
      heading: 'Your support request needs attention',
      body: "We'll keep business offers out of the way while you review your saved request.",
    },
    pending_upi_payment: {
      heading: "Let's take care of this payment first",
      body: "This payment needs your attention. We'll keep offers out of the way while you review it.",
    },
    settlement_difference: {
      heading: "Let's review this settlement first",
      body: "We'll keep offers out of the way while you review the settlement difference.",
    },
    pending_and_settlement: {
      heading: "Let's review your open items first",
      body: "We'll keep offers out of the way while you review your pending payment and settlement difference.",
    },
    active_journey: {
      heading: "We'll keep offers aside for now",
      body: "We'll keep offers out of the way while you complete this task.",
    },
    recent_dismissal: {
      heading: "We'll leave offers aside for now",
      body: "You can explore available business services whenever you're ready.",
    },
    frequency_limit: {
      heading: "We'll keep this space clear for now",
      body: "You can explore available business services whenever you're ready.",
    },
    no_eligible_offer: {
      heading: 'Nothing to explore right now',
      body: 'There are no relevant offers to show at the moment.',
    },
  },
  recommendations: {
    cyber_insurance: {
      title: 'Cyber Insurance',
      badgeLabel: 'Optional cover',
      observedDescription:
        'Protect from digital theft of funds at just ₹2/- per day.',
      relevanceLabel:
        'Shown because no payment or settlement issues are currently open. No personalised risk check was run.',
      nextActionHint:
        'Opens the 6-step optional cover preview. No purchase or commitment.',
      optionalSummary:
        'Optional business-protection cover listed under Grow your business. Explore the details whenever convenient — no action is required.',
      ctaLabel: 'Explore cover',
      limitationNote:
        'Full policy terms, insurer identity, coverage limits, exclusions, and eligibility details are not available here yet.',
    },
    dukandar_suraksha: {
      title: 'Dukandar Suraksha Shop Insurance',
      badgeLabel: 'Preview info',
      observedDescription:
        'Shop-protection insurance overview for retail outlets. Product terms and pricing are unavailable here.',
      relevanceLabel:
        'Informational overview only — no shop-risk assessment or quote was performed.',
      nextActionHint: 'Opens summary details only; no application flow exists.',
      optionalSummary: 'No live insurance product or pricing is implied here.',
      ctaLabel: 'View details',
      limitationNote:
        'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.',
    },
    dukandar_overdraft: {
      title: 'Dukandar Overdraft',
      badgeLabel: 'Preview info',
      observedDescription:
        'Working-capital overdraft overview. Eligibility, limits, and terms are unavailable here.',
      relevanceLabel:
        'Not inferred from a supplier bill alone. Requires separate eligibility checks.',
      nextActionHint: 'Opens summary details only; no credit application exists.',
      optionalSummary: 'Does not imply credit approval, limit, or eligibility.',
      ctaLabel: 'View details',
      limitationNote:
        'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.',
    },
    business_credit_card: {
      title: 'Business Credit Card',
      badgeLabel: 'Preview info',
      observedDescription:
        'Business credit card overview. Rates, limits, and fees are unavailable here.',
      relevanceLabel: 'Informational overview only; not triggered automatically.',
      nextActionHint: 'Opens summary details only; no application flow exists.',
      optionalSummary: 'Not offered as an active pre-approved HDFC product here.',
      ctaLabel: 'View details',
      limitationNote:
        'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.',
    },
    vendor_payments: {
      title: 'Vendor Payments',
      badgeLabel: 'Track payables',
      observedDescription:
        'Keep track of added supplier payables in one place. Payments cannot be initiated here yet.',
      relevanceLabel:
        'Shown because a supplier payable is added in your business context. No cash-flow gap is inferred.',
      nextActionHint:
        'Opens your saved supplier details (view only — no payment action).',
      optionalSummary:
        'View supplier dues alongside your closing summary. Payments cannot be initiated or completed here yet.',
      ctaLabel: 'View details',
      limitationNote:
        'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.',
    },
    soundbox: {
      title: 'Soundbox',
      badgeLabel: 'Preview info',
      observedDescription:
        'Audio payment confirmation overview for stores accepting UPI payments.',
      relevanceLabel:
        'Informational overview only — does not claim you own or lack a Soundbox.',
      nextActionHint: 'Opens summary details only; ordering is unavailable here.',
      optionalSummary:
        'Pricing, availability, and live ordering are not available here.',
      ctaLabel: 'View details',
      limitationNote:
        'Actual HDFC terms, rates, coverage, fees, limits, and workflows are unavailable here. Not a verified or pre-approved offer.',
    },
  },
  caseMeta: {
    caseA: {
      classification: 'Pending / Unconfirmed',
      summaryStatus: 'Awaiting final confirmation',
      merchantImplication:
        'Customer debit is recorded, but final acquirer confirmation has not matched and settlement credit is not confirmed yet. Check status before asking the customer to pay again.',
      steps: {
        initiatedLabel: 'Payment initiated',
        initiatedDetail: 'UPI request recorded on 24 Dec 2026 at 2:12 PM.',
        debitedLabel: 'Customer debit',
        debitedDetail: 'Debit reported at the customer bank side.',
        acquirerLabel: 'Final acquirer confirmation',
        acquirerDetail: 'Confirmation has not matched yet.',
        settlementLabel: 'Merchant settlement credit',
        settlementDetail: 'Credit confirmation is still pending.',
      },
    },
    caseB: {
      classification: 'Partial / Discrepancy',
      summaryStatus: '₹122 unmatched difference',
      merchantImplication:
        '₹16,560 reached your bank account — ₹122 less than the expected ₹16,682 net settlement. Only ₹118 in processing charges and GST is verified; the remaining ₹122 is unconfirmed.',
    },
  },
  tracker: {
    heading: 'Payment progress',
    referencePrefix: 'Ref',
    statusPrefix: 'Status',
    recorded: 'Recorded',
    notMatched: 'Not matched',
    pendingConfirmation: 'Pending confirmation',
    whatToDoNext: 'What to do next',
    guidance:
      'Please verify this status before asking the customer to pay again. You can save a support request on this device with these details ready.',
    prepareSupportCta: 'Prepare support request',
    supportSavedNotice: 'Saved on this device · Not sent to HDFC Bank',
  },
  reconciliation: {
    heading: 'Settlement breakdown',
    subtitle: 'Expected net settlement compared with bank credit received',
    grossSales: 'Gross eligible sales',
    verifiedProcessing: 'Verified processing fee',
    verifiedGst: 'Verified GST on fee',
    expectedNet: 'Expected net settlement',
    bankCredit: 'Bank credit received',
    unmatchedGap: 'Still unmatched',
    formulaHeading: 'How this adds up',
    line1: '₹16,800 − ₹118 = ₹16,682 expected net (₹100 processing + ₹18 GST)',
    line2: '₹16,800 − ₹16,560 = ₹240 gross-to-credit difference',
    line3: '₹240 − ₹118 = ₹122 still unmatched',
    disclaimer:
      'Only ₹118 in charges is verified here. The reason for the remaining ₹122 difference is not confirmed yet.',
    prepareSupportCta: 'Prepare support request',
  },
  resolver: {
    heading: 'Open items to review',
    caseABadge: 'Pending payment',
    caseBBadge: 'Settlement difference',
    inspectRecord: 'Review details',
    prepareSupport: 'Prepare request',
    viewSavedRequest: 'View saved request',
  },
  activityFeed: {
    heading: 'Things needing attention',
    pendingUpiTitle: '₹150 UPI payment pending',
    pendingUpiSub: 'UPI-CASE-A-001 · Awaiting final confirmation',
    settlementDiffTitle: '₹122 settlement difference',
    settlementDiffSub: 'ST-241224-018 · Unmatched after verified deductions',
    supplierDueTitle: 'Supplier payable added',
    supplierDueSub: 'Tracked separately from daily collections',
    savedRequestBadge: 'Saved on this device',
    reviewCta: 'Review',
  },
  closingExt: {
    languages: {
      en: 'English',
      bn: 'বাংলা',
      gu: 'ગુજરાતી',
      hi: 'हिन्दी',
      kn: 'ಕನ್ನಡ',
      ml: 'മലയാളം',
      mr: 'मराठी',
      pa: 'ਪੰਜਾਬੀ',
      ta: 'தமிழ்',
    },
    schedulePresets: {
      p8pm: 'Send daily closing at 8:00 PM',
      p9pm: 'Send daily closing at 9:00 PM',
      p10pm: 'Send daily closing at 10:00 PM',
    },
    personas: {
      solo_pharmacy: {
        shortLabel: 'Shree Enterprises',
        roleSummary: 'Pharmacy retail · daily closing summary',
        pendingAlert: 'One payment needs attention.',
        closingMessage:
          "Today's closing: ₹48,200 collected. UPI ₹31,400 | Card ₹16,800. One payment needs attention.",
        supplierVendor: 'Pharma distributor',
        supplierNote: 'Reminder only — not synced with accounting or bank.',
      },
      multi_staff_hardware: {
        shortLabel: 'Four-staff hardware store',
        roleSummary: '4 counters · staff-wise closing review',
        pendingAlert: 'One counter check is pending.',
        closingMessage:
          "Today's closing: ₹92,650 collected. UPI ₹54,200 | Card ₹38,450. One counter check is pending.",
      },
    },
    sheet: {
      title: 'Daily closing',
      subtitle: 'Separate sample closing summary · not today’s 22 Dec baseline',
      closeAria: 'Close daily closing',
      businessProfileLabel: 'Business profile',
      summaryTab: 'Summary',
      scheduleTab: 'Schedule',
      previewTab: 'Alert preview',
      totalCollected: 'Total collected',
      upiCollections: 'UPI collections',
      cardCollections: 'Card collections',
      separateNote:
        'Shown separately from the 22 Dec BizView total (₹11,58,754.00) and Case A/B records.',
      counterChecklistTitle: 'Staff counter checklist',
      counterPending: 'Check pending',
      counterChecked: 'Reviewed',
      markReviewed: 'Mark reviewed',
      reviewed: 'Reviewed',
      transactionsSuffix: 'txns',
      supplierReminderTitle: 'Distributor payable',
      addConnectedContextCta: 'Add supplier bill or export',
      manageConnectedContextCta: 'View connected context',
      chooseLanguageLabel: 'Message language',
      chooseLanguageHint:
        'Applies only to the outgoing daily closing message preview — separate from app display language.',
      closingTimeLabel: 'Closing time',
      pendingOnlyLabel: 'Pending alerts only',
      pendingOnlySub: 'Send an alert only when a payment or counter needs attention.',
      staffBreakdownLabel: 'Include staff breakdown',
      staffBreakdownSub: 'Show counter-wise totals in the closing summary.',
      saveScheduleCta: 'Save schedule',
      savedSchedulePrefix: 'Saved schedule',
      whatsappNotConnected:
        'WhatsApp delivery is not connected in this preview. No messages are sent automatically.',
      doneCta: 'Done',
    },
    whatsapp: {
      headerTitle: 'SmartHub Vyapar Alerts',
      headerSubtitle: 'Sample WhatsApp message preview',
      previewBadge: 'Preview only',
      sampleTime: '9:00 PM',
      notConnectedDisclosure:
        'WhatsApp delivery is not connected. This preview shows how your daily closing message would look.',
      staffSummaryHeading: 'Counter breakdown',
      supplierLine: 'Reminder — supplier payable',
      pendingCheckLine: 'Pending counter check',
      languageBadgePrefix: 'Message language',
    },
  },
  connectedContext: {
    title: 'Connected business context',
    subtitle: 'Track supplier dues alongside your daily closing summary',
    closeAria: 'Close connected business context',
    introNote:
      'Preview only. Live accounting sync and outward supplier payouts are not connected here.',
    sourceUploadTitle: 'Supplier bill (PDF / image)',
    sourceUploadSub: 'Add a sample payable invoice manually for review.',
    sourceKhatabookTitle: 'Khatabook export (PDF / Excel)',
    sourceKhatabookSub: 'Preview importing supplier dues from a ledger export.',
    sourceAccountingTitle: 'Accounting sync preview',
    sourceAccountingSub: 'Simulated connection — no external account is linked.',
    chooseSampleFile: 'Sample file',
    confirmAddCta: 'Add payable to closing',
    removeContextCta: 'Remove saved payable',
    addedBadge: 'Added',
    savedHeading: 'Currently tracked payable',
    supplierLabel: 'Supplier',
    amountLabel: 'Amount due',
    dueDateLabel: 'Due date',
    sourceLabel: 'Source',
    notConnectedNote:
      'Not synced with any live bank account or accounting software.',
    noPaymentNote:
      'View only — outward payments cannot be initiated from this screen.',
    doneCta: 'Done',
    selectFileNotice: 'Select a sample source before adding.',
    addedNotice: 'Supplier payable added to your closing context.',
    removedNotice: 'Supplier payable removed from your closing context.',
  },
  supportDraft: {
    backAria: 'Go back',
    headingCaseA: 'Support request — ₹150 UPI',
    headingCaseB: 'Support request — Settlement',
    localOnlyBanner:
      'Saved on this device only. Nothing is sent to HDFC Bank and no bank ticket ID is created.',
    recordSummaryTitle: 'Pre-filled record details',
    referenceLabel: 'Reference',
    amountLabel: 'Amount',
    dateLabel: 'Date',
    issueTypeLabel: 'Issue type',
    issueTypeCaseA: 'Pending UPI payment confirmation',
    issueTypeCaseB: 'Unmatched settlement difference',
    currentStatusLabel: 'Current status',
    noteLabel: 'Add a short note (optional)',
    notePlaceholder: 'Share anything helpful to remember about this issue...',
    saveLocallyCta: 'Save request on this device',
    viewSavedRequestsCta: 'View saved requests',
    savedSuccessTitle: 'Saved on this device',
    savedSuccessBody:
      'Not sent to HDFC Bank. You can review or update this saved request anytime under Help & Support.',
    submissionStatusValue: 'Saved on this device · Not sent to HDFC Bank',
    issueStatusCaseA: 'Payment still needs attention',
    issueStatusCaseB: 'Settlement difference still needs attention',
    issueStatusClosedPreview: 'Marked closed in local preview',
    markClosedPreviewCta: 'Mark closed (preview)',
    reopenPreviewCta: 'Reopen request',
    cancelDraftCta: 'Back',
    notSubmittedHint: 'Not sent to HDFC Bank',
    askVyaparAboutDraft: 'Ask Vyapar about this request',
  },
  savedRequests: {
    backAria: 'Back to Help & Support',
    title: 'Saved requests',
    subtitle: 'Requests prepared on this device for your reference',
    emptyTitle: 'No saved requests yet',
    emptyBody:
      'When you prepare a support request from a pending payment or settlement record, it will appear here.',
    submissionStatusLabel: 'Submission status',
    savedOnDevice: 'Saved on this device',
    notSentToBank: 'Not sent to HDFC Bank',
    issueStatusLabel: 'Issue status',
    issuePaymentNeedsAttention: 'Payment still needs attention',
    issueSettlementNeedsAttention: 'Settlement difference still needs attention',
    issueClosedPreview: 'Closed in local preview',
    notePrefix: 'Your note',
    openDraftCta: 'Review draft',
    reviewRecordCta: 'Review record',
    closePreviewCta: 'Mark closed (preview)',
    reopenPreviewCta: 'Reopen',
    localOnlyFooter:
      'These requests are stored only on this device. No bank ticket has been created and HDFC Bank verification has not started.',
    returnToHelpCta: 'Back to Help & Support',
  },
  reportsArticle: {
    backAria: 'Back to Help & Support',
    title: 'How to download a transaction report',
    subtitle: 'Follow the steps below or download a sample CSV right now',
    stepsHeading: 'Steps inside SmartHub Vyapar',
    step1: '1. Navigate to BizView',
    step2: '2. Go to Reports',
    step3: '3. Click Transaction',
    step4: '4. Select Save report',
    step5: '5. Click Proceed',
    availableNowHeading: 'Available in this preview',
    sampleReportBody:
      'Download a sample transaction report in CSV format containing illustrative records from this preview. This is not an official HDFC Bank statement.',
    downloadSampleCta: 'Download sample report',
    unavailableHeading: 'Not available in this preview',
    unavailableBody:
      'Live monthly bank statements, settlement MPR exports, and custom date-range downloads are not connected here yet.',
    askVyaparCta: 'Ask Vyapar about reports',
  },
  helpExt: {
    directMatchLabel: 'Direct answer',
    emptyHeading: 'No matching help article found',
    emptyBody:
      'Try searching for reports, settlement, payment, POS, or Soundbox — or ask Vyapar directly.',
    tryReportCta: 'Open transaction report guide',
    unavailableNotice: 'This help topic is not available in the preview yet.',
    reportTitle: 'Transaction report guide',
    reportDesc: 'Steps to save a report and download a sample CSV.',
    ticketHistorySub: 'Review requests saved on this device',
    askForTopic: 'Ask Vyapar about "{query}"',
  },
  cyberJourney: {
    headerTitle: 'Cyber Insurance',
    stepOf: 'Step {current} of {total}',
    closeAria: 'Close Cyber Insurance preview',
    originLabel: 'Opened from',
    optionalBadge: 'Optional cover',
    previewOnlyNotice:
      'Preview walkthrough only. No application is submitted, no insurer is assigned, and no policy becomes active.',
    noPaymentNotice: 'No payment or commitment is required in this preview.',
    step1Title: 'Protect from digital theft of funds',
    step1Subtitle: 'Explore optional cyber protection at just ₹2/- per day.',
    step1HighlightsTitle: 'Published overview highlights',
    highlight1: 'Unauthorised digital transactions and identity theft',
    highlight2: 'Malware-related data restoration and device support',
    highlight3: 'Online shopping/sales protection (subject to plan terms)',
    highlight4: 'Plans from ₹2/day · 1-year period · zero deductibles (illustrative)',
    externalInfoLink: 'View HDFC ERGO Cyber Sachet information',
    step1PrimaryCta: 'Explore cover',
    step2Title: 'Review business details',
    step2Subtitle: 'Enter sample details to preview the next steps.',
    businessNameLabel: 'Business name',
    businessCategoryLabel: 'Business category',
    contactNameLabel: 'Contact person',
    contactMobileLabel: 'Mobile number',
    cityLabel: 'City',
    pinCodeLabel: 'PIN code',
    validationBusinessName: 'Please enter a business name.',
    validationContactName: 'Please enter a contact name.',
    validationMobile: 'Please enter a valid 10-digit mobile number.',
    validationCity: 'Please enter a city.',
    validationPin: 'Please enter a valid 6-digit PIN code.',
    categories: {
      pharmacy: 'Pharmacy / Medical',
      grocery: 'Grocery / Kirana',
      hardware: 'Hardware / Tools',
      apparel: 'Apparel / Retail',
      electronics: 'Electronics',
      other: 'Other retail',
    },
    step2PrimaryCta: 'Review details',
    step3Title: 'What this cover aims to address',
    step3Subtitle: 'Summary of illustrative protection areas',
    protectionArea1: 'Digital payment fraud & unauthorised fund transfers',
    protectionArea2: 'Identity theft & phishing-related account misuse',
    protectionArea3: 'Malware recovery & data restoration guidance',
    protectionArea4: 'Online transaction risks across supported devices',
    illustrativeNote:
      'Actual policy wording, exclusions, limits, and insurer terms are not loaded in this preview.',
    step3PrimaryCta: 'Review details',
    step4Title: 'Confirm details for preview',
    step4Subtitle: 'Check the information you entered before continuing.',
    reviewSummaryTitle: 'Your preview summary',
    consentLabel:
      'I understand this is a preview walkthrough only and does not submit an insurance application or purchase a policy.',
    consentError: 'Please tick the confirmation box to continue the preview.',
    step4PrimaryCta: 'Continue preview',
    step5Title: 'Partner handoff preview',
    step5Subtitle: 'How a live insurance partner step would work',
    partnerPreviewNote:
      'No partner connection exists in this preview. No insurer has been assigned and no data has left your device.',
    whatWouldHappenTitle: 'What would happen next in a live flow',
    nextStep1: 'You would review final terms, exclusions, and pricing on the partner portal.',
    nextStep2: 'You would confirm eligibility and complete any required verification.',
    nextStep3: 'A policy would only start after explicit consent and payment confirmation.',
    step5PrimaryCta: 'Continue preview',
    step6Title: 'Preview walkthrough complete',
    step6Subtitle: 'No application was submitted and no policy is active.',
    step6StatusBadge: 'Preview only · No policy issued',
    step6SummaryBody:
      'Thanks for exploring Cyber Insurance. Whenever you want to revisit it, you can open it again from Grow your business or Ask Vyapar.',
    step6RestartCta: 'Review details',
    step6DoneCta: 'Back to BizView',
    askVyaparLink: 'Ask Vyapar about Cyber Insurance',
    dismissCta: 'Not now',
  },
  notices: {
    returnTo: 'Return to {screen}',
    conversationHeading: 'Conversation',
    noPreviousConversations: 'No previous conversations yet.',
    reportDownloaded: 'Sample transaction report CSV downloaded.',
    supportSavedLocal:
      'Saved on this device. Not sent to HDFC Bank.',
    supportClosedLocal: 'Request marked closed in local preview.',
    supportReopenedLocal: 'Saved request reopened.',
    issueResolvedLocal: 'Marked reviewed in this preview.',
    issueReopenedLocal: 'Issue reopened in this preview.',
    closingSaved: 'Daily closing schedule saved for {time}.',
    cyberDismissed: 'Got it — we will leave this offer aside for now.',
    cyberCompleted: 'Cyber Insurance preview complete. No policy was purchased.',
    dataResetDone: 'Saved preview data cleared.',
    tourCompleted: 'Welcome to SmartHub Vyapar.',
    tourSkipped: 'Guided tour skipped. Replay anytime from BizView.',
    supplierAdded: 'Supplier payable added to Connected business context.',
    supplierRemoved: 'Supplier payable removed.',
    crossSellReset: 'Offer preferences reset for this preview.',
    openRequestsLabel: 'Saved requests',
    screenLabels: {
      bizview: 'BizView',
      transaction: 'Transaction',
      settlements: 'Settlements',
      payments: 'Payments',
      profile: 'Profile',
      help_landing: 'Help & Support',
      help_reports: 'Reports',
      support_draft_case_a: 'Support Request — ₹150 UPI',
      support_draft_case_b: 'Support Request — Settlement',
    },
  },
  askEngine: {
    emptyPrompt:
      'Ask about sales, settlements, the ₹150 UPI payment, downloading a report, POS, Soundbox, SMS Pay, overdraft, supplier dues, or Cyber Insurance.',
    clarification:
      'Could you clarify which topic you mean — for example, Cyber Insurance, Dukandar Suraksha, POS, Soundbox, SMS Pay, Dukandar Overdraft, downloading a report, your ₹150 pending UPI payment, the ₹122 settlement difference, or supplier payables?',
    pausedSuffix:
      ' Related offers are kept out of the way while an open issue or task needs attention.',
    directReportCard: {
      label: 'Direct action',
      title: 'Transaction report (CSV)',
      whyRelevant:
        'Download a sample transaction summary directly without following all five navigation steps.',
      outcome: 'Exports a sample CSV — not an official bank statement.',
      ctaLabel: 'Download sample report',
    },
    cyberCard: {
      label: 'Optional cover',
      title: 'Cyber Insurance',
      whyRelevant:
        'No payment or settlement issues are currently open on your account.',
      outcome:
        'Open the 6-step cover exploration preview — no payment or live submission.',
      ctaLabel: 'Explore cover',
    },
    cyberExternalLinkLabel: 'HDFC ERGO Cyber Sachet product information',
    reportSteps: [
      '1. Navigate to BizView',
      '2. Go to Reports',
      '3. Click Transaction',
      '4. Select Save report',
      '5. Click Proceed',
    ],
    actions: {
      openHelpLanding: 'Open Help & Support',
      openHelpReports: 'Open Reports guide',
      openConnectedContext: 'Open Connected context',
      reviewSupplierDetails: 'Review supplier details',
      addSupplierBill: 'Add supplier bill',
      returnToTransaction: 'Return to transaction',
      viewPaymentStatus: 'View payment status',
      prepareSupportRequest: 'Prepare support request',
      returnToSettlement: 'Return to settlement',
      reviewSettlement: 'Review settlement',
      requestForCaseA: 'Request for ₹150 UPI',
      requestForCaseB: 'Request for settlement',
    },
    intents: {
      cyber_insurance: {
        topic: 'Cyber Insurance',
        text: 'Cyber Insurance is an optional business-protection cover listed under Grow your business: "Protect from digital theft of funds at just ₹2/- per day." Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording.',
        altText:
          'Cyber Insurance (Protect from digital theft of funds at just ₹2/- per day.) is based on publicly described HDFC ERGO Cyber Sachet protection. Exact coverage, sum insured, exclusions, and eligibility depend on the selected product and final policy wording.',
        bullets: [
          'Unauthorised digital transactions & identity theft',
          'Malware-related data restoration, decontamination & hardware replacement',
          'Online shopping/sales risks & multiple-device cover (subject to selected plan)',
          'Published highlights: plans from ₹2/day · 1-year period · ₹10,000 to ₹5 crore range · zero deductibles',
        ],
      },
      dukandar_suraksha: {
        topic: 'Dukandar Suraksha Shop Insurance',
        text: 'Dukandar Suraksha Shop Insurance covers physical retail-shop protection concepts such as fire and theft (BizView references a @ ₹16/day banner, *T&C Apply). Full policy wording, sum insured, exclusions, and an application flow are not available here yet. This is separate from Cyber Insurance, which focuses on digital theft.',
        bullets: [
          'Physical shop risks: fire and theft protection concept (@ ₹16/day banner, *T&C Apply)',
          'Full product terms and dedicated enrolment journey are not available yet.',
        ],
      },
      health_insurance: {
        topic: 'Health Insurance',
        text: 'Health Insurance plans, pricing, and enrolment are not currently loaded here. No quote or eligibility check is available.',
        bullets: [
          'Protection option currently available to explore: Cyber Insurance under Grow your business.',
        ],
      },
      pos: {
        topic: 'POS / mPOS Devices',
        text: 'POS and mPOS devices let you accept debit, credit, and contactless card payments alongside QR. Pricing, MDR fees, and device availability are not loaded here, and this does not assume whether you already have a POS device.',
      },
      card_acceptance: {
        topic: 'Card Acceptance',
        text: 'Card payments (debit, credit, and contactless) are accepted through a POS or mPOS terminal alongside QR. Exact terminal fees and settlement terms are not available here.',
      },
      soundbox: {
        topic: 'Soundbox',
        text: 'Soundbox provides spoken audio payment alerts for incoming UPI collections during busy store hours. Pricing, ordering, and device status are not available here.',
      },
      sms_pay: {
        topic: 'SMS Pay / Payment Links',
        text: 'SMS Pay / payment links let customers pay digitally remotely without scanning an in-store QR. Link creation, charges, and activation status are not available here.',
      },
      upi: {
        topic: 'UPI Payments',
        text: 'UPI lets customers pay directly into your linked settlement account by scanning your QR. In the Shree Enterprises daily closing summary, UPI collections are ₹31,400 (separate from the 22 Dec daily sales total).',
      },
      qr: {
        topic: 'QR Payments',
        text: 'QR standees let customers scan and pay via any UPI app. Physical QR ordering is not completed here.',
      },
      dukandar_overdraft: {
        topic: 'Dukandar Overdraft',
        text: 'Dukandar Overdraft is a working-capital concept for merchant businesses. Interest rates, credit limits, repayment terms, and eligibility criteria are not available here — no credit check or pre-approval has been run.',
      },
      business_loans: {
        topic: 'Business Loans',
        text: 'Business financing options such as merchant loans or Dukandar Overdraft depend on separate bank assessment. Loan rates, limits, and applications are not available here yet.',
      },
      credit_cards: {
        topic: 'Business Credit Cards',
        text: 'Business Credit Card helps separate business expenses. Card fees, limits, and eligibility details are not available here yet.',
      },
      vendor_payments: {
        topic: 'Vendor Payments',
        text: 'Vendor Payments helps organise confirmed supplier payables alongside daily closing. Outward payouts cannot be initiated here yet.',
      },
      supplier_payables: {
        topic: 'Supplier Payables',
        text: 'No supplier payable is confirmed yet. Add a supplier bill or Khatabook export under Daily Closing → Connected business context to track upcoming dues here.',
      },
      connected_context: {
        topic: 'Connected Business Context',
        text: 'Connected business context lets you add a supplier bill (PDF/image) or Khatabook export (PDF/Excel) to review supplier dues alongside your daily closing summary. Live accounting sync is not connected here yet.',
      },
      reports_downloads: {
        topic: 'Reports & Downloads',
        text: 'You can download a sample transaction report CSV directly here (not an official bank statement). For manual navigation, follow these five steps:',
      },
      transactions_case_a: {
        topic: 'Pending UPI Payment',
        text: 'For UPI-CASE-A-001 (₹150.00 UPI, Main Store, 24 Dec 2026 at 2:12 PM), customer debit is recorded, but final acquirer confirmation has not matched and settlement credit is not confirmed. Check this status before asking the customer to pay again.',
        bullets: [
          '1. Payment initiated — Recorded',
          '2. Customer debit — Recorded',
          '3. Final acquirer confirmation — Not matched',
          '4. Merchant settlement credit — Pending confirmation',
        ],
      },
      settlement_case_b: {
        topic: 'Settlement Difference',
        text: 'For settlement ST-241224-018 (24 Dec 2026), ₹16,560 reached your bank account — ₹122 below the expected ₹16,682 net settlement. Only ₹118 in processing charges and GST is verified; the reason for the remaining ₹122 is not confirmed yet.',
        bullets: [
          '₹16,800 − ₹118 = ₹16,682 expected net (₹100 processing + ₹18 GST)',
          '₹16,800 − ₹16,560 = ₹240 gross-to-credit difference',
          '₹240 − ₹118 = ₹122 still unmatched',
        ],
      },
      settlement_baseline: {
        topic: "Today's Settlement (22 Dec)",
        text: "All ₹11,58,754.00 from today's 47 transactions (22 Dec 2026) are settled, with ₹0 in deductions and ₹0 pending.",
      },
      daily_collections: {
        topic: 'Daily Collections & Sales',
        text: "Today's sales (22 Dec 2026) are ₹11.58L across 47 transactions — ₹3.08L below yesterday's ₹14.66L (about 21% lower). Separately, the Shree Enterprises daily closing summary shows ₹48,200 (UPI ₹31,400 | Card ₹16,800).",
        bullets: [
          'BizView today: ₹11.58L (47 transactions)',
          'Yesterday: ₹14.66L (−₹3.08L, ≈ -21%)',
          'Daily closing summary (separate): ₹48,200 (UPI ₹31,400 | Card ₹16,800)',
        ],
      },
      service_requests: {
        topic: 'Support Requests',
        text: 'To raise a support request, open the relevant Transaction or Settlement record and select Prepare support request so reference details carry forward automatically. Saved requests are not submitted to HDFC Bank yet, and no ticket ID is created.',
      },
      help_articles: {
        topic: 'Help & Support',
        text: 'Help & Support covers six areas: Profile, Payments, Settlements, Reports, PoS/mPOS Device, and Soundbox & QR. Full instructions and sample CSV download are available under Reports.',
      },
      follow_through_status: {
        topic: 'Support Request Status',
        text: 'No ticket has been submitted to HDFC Bank{refNote}. Saved requests stay under Help & Support → Saved requests for review — no bank ticket ID was created and bank verification has not started.',
      },
      out_of_scope_forecast: {
        topic: 'Sales Forecast',
        text: 'Sales forecasts and future revenue predictions are not available in this preview.',
      },
      out_of_scope_peak_hour: {
        topic: 'Peak Hour Insights',
        text: 'Hourly peak-traffic analytics are not available in this preview.',
      },
      out_of_scope_staff: {
        topic: 'Staff Access & Management',
        text: 'Staff permission management is not available in this preview. You can review sample counter totals inside Daily closing for the multi-staff store profile.',
      },
      out_of_scope_outlets: {
        topic: 'Multi-Outlet Breakdown',
        text: 'Outlet-by-outlet comparison analytics are not available in this preview.',
      },
    },
    dynamic: {
      vendorWithContext:
        'Vendor Payments can track your confirmed payable: {amount} to {supplier}, due {dueDate}. Outward payouts cannot be initiated here yet.',
      vendorWithoutContext:
        'Vendor Payments helps organise confirmed supplier payables alongside daily closing. Outward payouts cannot be initiated here yet — add a bill under Daily Closing → Connected business context first.',
      supplierWithContext:
        'Based on your confirmed {source}, you have {amount} payable to {supplier}, due {dueDate}. No payment has been initiated here, and this is tracked separately from daily collections.',
      supplierBullets: {
        supplier: 'Supplier: {supplier}',
        amount: 'Amount payable: {amount}',
        dueDate: 'Due date: {dueDate}',
        source: 'Source: {source}',
      },
      reportCustom:
        'Custom date-range reports are not available here yet. You can download a sample transaction CSV directly or view the Reports guide.',
      reportContents:
        'The sample CSV includes dataset label, record type, reference, date, time, outlet/source, payment mode, amount, status, and notes. It contains sample data only and is not an official bank statement.',
      draftCaseA:
        'This draft already carries the details for UPI-CASE-A-001 (₹150 UPI, Main Store, 24 Dec 2026, 2:12 PM). Saved on this device only — nothing has been sent to HDFC Bank.',
      draftCaseB:
        'This draft already carries the settlement details for ST-241224-018 (₹16,800 gross, ₹118 verified deductions, ₹16,682 expected net, ₹16,560 credited, ₹122 unmatched). Saved on this device only — nothing has been sent to HDFC Bank.',
      followThroughWithRef: ' for {ref}',
    },
  },
};
