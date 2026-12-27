import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Info,
  Lock,
  MessageSquare,
  Pencil,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  BUSINESS_CATEGORY_OPTIONS,
  CYBER_JOURNEY_STEPS,
  createDefaultBusinessDraft,
  INITIAL_CYBER_BUSINESS_DETAILS,
  SUPPORTED_CYBER_PRODUCT_INFO,
  TOTAL_CYBER_JOURNEY_STEPS,
  validateBusinessDetails,
  type BusinessDetailsErrors,
  type CyberBusinessDetailsDraft,
  type CyberJourneyOrigin,
  type CyberJourneyStepNumber,
} from '../../data/cyberInsuranceJourney';
import type { CrossSellRecommendation } from '../../data/recommendations';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSelector } from '../shell/LanguageSelector';

interface CyberInsuranceDetailSheetProps {
  recommendation: CrossSellRecommendation;
  origin?: CyberJourneyOrigin;
  canReturnToAskVyapar?: boolean;
  step?: CyberJourneyStepNumber;
  draft?: CyberBusinessDetailsDraft;
  consentChecked?: boolean;
  onStepChange?: (step: CyberJourneyStepNumber) => void;
  onDraftChange?: (draft: CyberBusinessDetailsDraft) => void;
  onConsentChange?: (checked: boolean) => void;
  onClose: () => void;
  onReturnToGrowBusiness?: () => void;
  onReturnToAskVyapar?: () => void;
}

/**
 * Embedded Cyber Insurance 6-step preview walkthrough inside HDFC SmartHub Vyapar.
 * - Localised across all 9 languages via ext.cyberJourney and ext.recommendations
 * - Strictly framed as preview-only ("Continue preview", "Review details", "Explore cover")
 * - Never claims policy issuance, insurer assignment, or payment collection
 */
export function CyberInsuranceDetailSheet({
  recommendation,
  origin = 'grow_business',
  canReturnToAskVyapar = false,
  step: controlledStep,
  draft: controlledDraft,
  consentChecked: controlledConsent,
  onStepChange,
  onDraftChange,
  onConsentChange,
  onClose,
  onReturnToGrowBusiness,
  onReturnToAskVyapar,
}: CyberInsuranceDetailSheetProps) {
  const { t, ext } = useLanguage();
  const copy = ext.cyberJourney;
  const localizedRec = ext.recommendations[recommendation.id];

  const isCyberJourney = recommendation.id === 'cyber_insurance';
  const [internalStep, setInternalStep] = useState<CyberJourneyStepNumber>(1);
  const [internalDraft, setInternalDraft] = useState<CyberBusinessDetailsDraft>(() =>
    createDefaultBusinessDraft()
  );
  const [errors, setErrors] = useState<BusinessDetailsErrors>({});
  const [internalConsent, setInternalConsent] = useState(false);
  const [consentError, setConsentError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const step = controlledStep ?? internalStep;
  const draft = controlledDraft ?? internalDraft;
  const consentChecked = controlledConsent ?? internalConsent;

  const setStep = (next: CyberJourneyStepNumber) => {
    if (onStepChange) {
      onStepChange(next);
    } else {
      setInternalStep(next);
    }
  };

  const setDraft = (
    updater:
      | CyberBusinessDetailsDraft
      | ((prev: CyberBusinessDetailsDraft) => CyberBusinessDetailsDraft)
  ) => {
    const next = typeof updater === 'function' ? updater(draft) : updater;
    if (onDraftChange) {
      onDraftChange(next);
    } else {
      setInternalDraft(next);
    }
  };

  const setConsentChecked = (checked: boolean) => {
    if (onConsentChange) {
      onConsentChange(checked);
    } else {
      setInternalConsent(checked);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  const handleReturnToGrow = () => {
    if (onReturnToGrowBusiness) {
      onReturnToGrowBusiness();
    } else {
      onClose();
    }
  };

  if (!isCyberJourney) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col justify-end"
        role="dialog"
        aria-modal="true"
        aria-label={localizedRec.title}
      >
        <button
          type="button"
          aria-label={copy.closeAria}
          onClick={onClose}
          className="fixed inset-0 bg-black/45"
        />

        <div className="relative z-10 mx-auto w-full max-w-[430px] rounded-t-[24px] bg-white px-5 pb-6 pt-3 shadow-[0_-8px_32px_rgba(16,24,40,0.2)] pb-safe">
          <div className="flex justify-center pb-3">
            <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
          </div>

          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#D7E3F6] bg-[#E6EFFC] text-[#1349C5]"
                aria-hidden="true"
              >
                <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium text-[#5B6472]">
                  {t.bizview.growYourBusiness} · {localizedRec.badgeLabel}
                </p>
                <h2 className="truncate text-[18px] font-bold text-[#1A1F2C]">
                  {localizedRec.title}
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <LanguageSelector variant="onLight" />
              <button
                type="button"
                onClick={onClose}
                aria-label={t.common.close}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4">
            <p className="text-[14.5px] font-medium leading-relaxed text-[#1A1F2C]">
              {localizedRec.observedDescription}
            </p>
          </div>

          <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#343B48]">
            <div className="rounded-[12px] border border-[#DCE5F5] bg-[#F6F8FD] p-3 text-[12.5px]">
              <p className="font-semibold text-[#1A1F2C]">
                {localizedRec.badgeLabel}
              </p>
              <p className="mt-0.5 text-[#343B48]">{localizedRec.relevanceLabel}</p>
            </div>
            <p className="text-[#454D5C]">{localizedRec.optionalSummary}</p>
            <p className="text-[12px] text-[#5B6472]">{localizedRec.limitationNote}</p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleReturnToGrow}
              className="flex h-11 w-full items-center justify-center rounded-[10px] bg-[#1349C5] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
            >
              {copy.step6DoneCta}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const originText =
    origin === 'ask_vyapar' ? t.common.askVyapar : t.bizview.growYourBusiness;

  const stepHeadings: Record<CyberJourneyStepNumber, string> = {
    1: copy.step1Title,
    2: copy.step2Title,
    3: copy.step3Title,
    4: copy.step4Title,
    5: copy.step5Title,
    6: copy.step6Title,
  };

  const localizedErrors = (raw: BusinessDetailsErrors): BusinessDetailsErrors => {
    const out: BusinessDetailsErrors = {};
    if (raw.businessName) out.businessName = copy.validationBusinessName;
    if (raw.contactName) out.contactName = copy.validationContactName;
    if (raw.contactMobile) out.contactMobile = copy.validationMobile;
    if (raw.city) out.city = copy.validationCity;
    if (raw.pinCode) out.pinCode = copy.validationPin;
    return out;
  };

  const handleFieldChange = <K extends keyof CyberBusinessDetailsDraft>(
    field: K,
    value: CyberBusinessDetailsDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof BusinessDetailsErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleStepTwoContinue = () => {
    const nextErrors = validateBusinessDetails(draft);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(localizedErrors(nextErrors));
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleReviewContinue = () => {
    if (!consentChecked) {
      setConsentError(copy.consentError);
      return;
    }
    setConsentError(null);
    setStep(5);
  };

  const categoryLabels = [
    copy.categories.pharmacy,
    copy.categories.grocery,
    copy.categories.hardware,
    copy.categories.apparel,
    copy.categories.electronics,
    copy.categories.other,
  ];

  const getLocalizedCategoryLabel = (value: string) => {
    const idx = (BUSINESS_CATEGORY_OPTIONS as readonly string[]).indexOf(value);
    if (idx >= 0 && categoryLabels[idx]) return categoryLabels[idx];
    return value;
  };

  const formattedMobile = draft.contactMobile.replace(/\D/g, '');
  const formattedPin = draft.pinCode.replace(/\D/g, '');
  const stepLabel = copy.stepOf
    .replace('{current}', String(step))
    .replace('{total}', String(TOTAL_CYBER_JOURNEY_STEPS));

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.headerTitle} — ${stepLabel}: ${stepHeadings[step]}`}
    >
      <button
        type="button"
        aria-label={copy.closeAria}
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      <div className="relative z-10 mx-auto flex max-h-[92vh] w-full max-w-[430px] flex-col rounded-t-[24px] bg-white shadow-[0_-8px_36px_rgba(8,36,104,0.22)]">
        {/* Mobile drag handle */}
        <div className="flex justify-center pb-1 pt-2.5">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        {/* Sticky Header */}
        <div className="shrink-0 border-b border-[#E6EAF2] px-5 pb-3 pt-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#D7E3F6] bg-[#E6EFFC] text-[#1349C5]"
                aria-hidden="true"
              >
                <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-[#5B6472]">
                  {copy.headerTitle} · {copy.originLabel}: {originText}
                </p>
                <h2 className="text-[16.5px] font-bold leading-snug text-[#1A1F2C]">
                  {stepHeadings[step]}
                </h2>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <LanguageSelector variant="onLight" />
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeAria}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <X className="h-5 w-5" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Compact 6-step progress indicator */}
          <div className="mt-3" aria-label={stepLabel}>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold text-[#1349C5] tabular-nums">
                {stepLabel}
              </span>
              <span className="text-[#5B6472]">{copy.optionalBadge}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-6 gap-1.5" aria-hidden="true">
              {CYBER_JOURNEY_STEPS.map((entry) => (
                <span
                  key={entry.step}
                  className={`h-1.5 rounded-full transition-colors ${
                    entry.step < step
                      ? 'bg-[#082468]'
                      : entry.step === step
                        ? 'bg-[#1349C5]'
                        : 'bg-[#E2E6EE]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Step Body */}
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto px-5 py-4 md:px-6 md:py-5"
        >
          {/* STEP 1 — Cover Overview */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#CFE0F5] bg-[#F4F7FD] p-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#1349C5]">
                  {copy.optionalBadge}
                </p>
                <h3 className="mt-1 text-[19px] font-bold leading-snug text-[#1A1F2C]">
                  {copy.step1Title}
                </h3>
                <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-[#1A1F2C]">
                  {copy.step1Subtitle}
                </p>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                  {copy.step1HighlightsTitle}
                </p>
                <ul className="mt-2.5 space-y-2 text-[13px] text-[#343B48]">
                  {[copy.highlight1, copy.highlight2, copy.highlight3, copy.highlight4].map(
                    (line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]"
                          strokeWidth={2}
                        />
                        <span>{line}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="rounded-[12px] border border-[#E6EAF2] bg-white p-3.5 text-[12.5px] leading-relaxed text-[#454D5C]">
                <p>{copy.previewOnlyNotice}</p>
                <p className="mt-1 text-[#5B6472]">{copy.noPaymentNotice}</p>
                <a
                  href={SUPPORTED_CYBER_PRODUCT_INFO.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <span>{copy.externalInfoLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                </a>
              </div>

              {canReturnToAskVyapar && onReturnToAskVyapar && (
                <button
                  type="button"
                  onClick={onReturnToAskVyapar}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{copy.askVyaparLink}</span>
                </button>
              )}
            </div>
          )}

          {/* STEP 2 — Sample Business Details */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#454D5C]">
                {copy.step2Subtitle}
              </p>

              <div className="space-y-3 rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <div>
                  <label
                    htmlFor="cyber-business-name"
                    className="block text-[12.5px] font-medium text-[#343B48]"
                  >
                    {copy.businessNameLabel}
                  </label>
                  <input
                    id="cyber-business-name"
                    type="text"
                    value={draft.businessName}
                    onChange={(e) => handleFieldChange('businessName', e.target.value)}
                    className={`mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[13.5px] text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35 ${
                      errors.businessName ? 'border-[#C93B3B]' : 'border-[#D4DAE4]'
                    }`}
                  />
                  {errors.businessName && (
                    <p className="mt-1 text-[11.5px] font-medium text-[#C93B3B]">
                      {errors.businessName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="cyber-business-category"
                    className="block text-[12.5px] font-medium text-[#343B48]"
                  >
                    {copy.businessCategoryLabel}
                  </label>
                  <select
                    id="cyber-business-category"
                    value={draft.businessCategory}
                    onChange={(e) =>
                      handleFieldChange('businessCategory', e.target.value)
                    }
                    className="mt-1 h-10 w-full rounded-[10px] border border-[#D4DAE4] bg-white px-3 text-[13.5px] text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35"
                  >
                    {BUSINESS_CATEGORY_OPTIONS.map((option, idx) => (
                      <option key={option} value={option}>
                        {categoryLabels[idx] ?? option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cyber-contact-name"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      {copy.contactNameLabel}
                    </label>
                    <input
                      id="cyber-contact-name"
                      type="text"
                      value={draft.contactName}
                      onChange={(e) => handleFieldChange('contactName', e.target.value)}
                      autoComplete="name"
                      className={`mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[13.5px] text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35 ${
                        errors.contactName ? 'border-[#C93B3B]' : 'border-[#D4DAE4]'
                      }`}
                    />
                    {errors.contactName && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#C93B3B]">
                        {errors.contactName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cyber-contact-mobile"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      {copy.contactMobileLabel}
                    </label>
                    <input
                      id="cyber-contact-mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={draft.contactMobile}
                      onChange={(e) =>
                        handleFieldChange(
                          'contactMobile',
                          e.target.value.replace(/\D/g, '').slice(0, 10)
                        )
                      }
                      autoComplete="tel-national"
                      className={`mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[13.5px] tabular-nums text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35 ${
                        errors.contactMobile ? 'border-[#C93B3B]' : 'border-[#D4DAE4]'
                      }`}
                    />
                    {errors.contactMobile && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#C93B3B]">
                        {errors.contactMobile}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cyber-city"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      {copy.cityLabel}
                    </label>
                    <input
                      id="cyber-city"
                      type="text"
                      value={draft.city}
                      onChange={(e) => handleFieldChange('city', e.target.value)}
                      autoComplete="address-level2"
                      className={`mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[13.5px] text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35 ${
                        errors.city ? 'border-[#C93B3B]' : 'border-[#D4DAE4]'
                      }`}
                    />
                    {errors.city && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#C93B3B]">
                        {errors.city}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cyber-pin"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      {copy.pinCodeLabel}
                    </label>
                    <input
                      id="cyber-pin"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={draft.pinCode}
                      onChange={(e) =>
                        handleFieldChange(
                          'pinCode',
                          e.target.value.replace(/\D/g, '').slice(0, 6)
                        )
                      }
                      autoComplete="postal-code"
                      className={`mt-1 h-10 w-full rounded-[10px] border bg-white px-3 text-[13.5px] tabular-nums text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35 ${
                        errors.pinCode ? 'border-[#C93B3B]' : 'border-[#D4DAE4]'
                      }`}
                    />
                    {errors.pinCode && (
                      <p className="mt-1 text-[11.5px] font-medium text-[#C93B3B]">
                        {errors.pinCode}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-[10px] border border-[#DCE5F5] bg-[#F4F7FD] px-3 py-2.5 text-[12px] text-[#343B48]">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1349C5]" strokeWidth={2} />
                <p>{copy.noPaymentNotice}</p>
              </div>
            </div>
          )}

          {/* STEP 3 — Illustrative Protection Areas */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#CFE0F5] bg-[#F4F7FD] p-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#1349C5]">
                  {copy.step3Subtitle}
                </p>
                <p className="mt-1 text-[14.5px] font-semibold text-[#1A1F2C]">
                  {copy.step3Title}
                </p>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <ul className="space-y-2.5">
                  {[
                    copy.protectionArea1,
                    copy.protectionArea2,
                    copy.protectionArea3,
                    copy.protectionArea4,
                  ].map((area) => (
                    <li key={area} className="flex items-start gap-2.5 text-[13px]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]"
                        strokeWidth={2}
                      />
                      <span className="text-[#1A1F2C]">{area}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
                  <p className="text-[12.5px] leading-relaxed text-[#454D5C]">
                    {copy.illustrativeNote}
                  </p>
                </div>
                <a
                  href={SUPPORTED_CYBER_PRODUCT_INFO.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <span>{copy.externalInfoLink}</span>
                  <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                </a>
              </div>
            </div>
          )}

          {/* STEP 4 — Review Details for Preview */}
          {step === 4 && (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#454D5C]">
                {copy.step4Subtitle}
              </p>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                    {copy.reviewSummaryTitle}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[#1349C5] hover:bg-[#EEF3FC]"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>{t.common.back}</span>
                  </button>
                </div>

                <dl className="mt-2.5 divide-y divide-[#E6EAF2] text-[13px]">
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">{copy.businessNameLabel}</dt>
                    <dd className="min-w-0 break-words text-right font-semibold text-[#1A1F2C]">
                      {draft.businessName.trim()}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">{copy.businessCategoryLabel}</dt>
                    <dd className="min-w-0 break-words text-right font-medium text-[#1A1F2C]">
                      {getLocalizedCategoryLabel(draft.businessCategory)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">{copy.contactNameLabel}</dt>
                    <dd className="min-w-0 break-words text-right font-medium text-[#1A1F2C]">
                      {draft.contactName.trim()}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">{copy.contactMobileLabel}</dt>
                    <dd className="min-w-0 text-right font-medium tabular-nums text-[#1A1F2C]">
                      {formattedMobile}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">
                      {copy.cityLabel} / {copy.pinCodeLabel}
                    </dt>
                    <dd className="min-w-0 break-words text-right font-medium tabular-nums text-[#1A1F2C]">
                      {draft.city.trim()}, {formattedPin}
                    </dd>
                  </div>
                </dl>
              </div>

              <div
                className={`rounded-[14px] border p-4 transition-colors ${
                  consentError
                    ? 'border-[#C93B3B] bg-[#FEF6F6]'
                    : 'border-[#D4DAE4] bg-white'
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => {
                      setConsentChecked(e.target.checked);
                      if (e.target.checked) setConsentError(null);
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#9BA4B5] text-[#1349C5] focus:ring-[#1349C5]/40"
                  />
                  <span className="text-[12.5px] leading-relaxed text-[#343B48]">
                    {copy.consentLabel}
                  </span>
                </label>
                {consentError && (
                  <p className="mt-2 pl-7 text-[12px] font-medium text-[#C93B3B]">
                    {consentError}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 5 — Partner Handoff Preview */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#CFE0F5] bg-[#F4F7FD] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D7E3F6] bg-white text-[#1349C5]">
                    <ExternalLink className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#1A1F2C]">
                      {copy.step5Title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                      {copy.partnerPreviewNote}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <p className="text-[13px] font-semibold text-[#1A1F2C]">
                  {copy.whatWouldHappenTitle}
                </p>
                <ol className="mt-2.5 space-y-2.5 text-[13px] leading-relaxed text-[#343B48]">
                  {[copy.nextStep1, copy.nextStep2, copy.nextStep3].map(
                    (line, index) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF3FC] text-[11px] font-bold text-[#1349C5] tabular-nums">
                          {index + 1}
                        </span>
                        <span>{line}</span>
                      </li>
                    )
                  )}
                </ol>
              </div>

              <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3 text-[12.5px] leading-relaxed text-[#454D5C]">
                {copy.previewOnlyNotice}
              </div>
            </div>
          )}

          {/* STEP 6 — Preview Complete */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#DCE5F5] bg-[#F4F7FD] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6EFFC] text-[#082468]">
                    <Info className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#1349C5]">
                      {copy.step6StatusBadge}
                    </p>
                    <h3 className="mt-1 text-[17px] font-bold text-[#1A1F2C]">
                      {copy.step6Title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                      {copy.step6SummaryBody}
                    </p>
                    <p className="mt-1.5 text-[12px] font-medium text-[#5B6472]">
                      {draft.businessName.trim() ||
                        INITIAL_CYBER_BUSINESS_DETAILS.businessName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <h4 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  {copy.whatWouldHappenTitle}
                </h4>
                <ol className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-[#343B48]">
                  {[copy.nextStep1, copy.nextStep2, copy.nextStep3].map(
                    (line, index) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2F4F8] text-[11px] font-bold text-[#343B48] tabular-nums">
                          {index + 1}
                        </span>
                        <span>{line}</span>
                      </li>
                    )
                  )}
                </ol>
              </div>

              {canReturnToAskVyapar && onReturnToAskVyapar && (
                <button
                  type="button"
                  onClick={onReturnToAskVyapar}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{copy.askVyaparLink}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="shrink-0 border-t border-[#E6EAF2] bg-white px-5 py-3.5 pb-safe">
          {step === 1 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={handleReturnToGrow}
                className="flex h-11 items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                {copy.dismissCta}
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA]"
              >
                <span>{copy.step1PrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>
              <button
                type="button"
                onClick={handleStepTwoContinue}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA]"
              >
                <span>{copy.step2PrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA]"
              >
                <span>{copy.step3PrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                <Pencil className="h-4 w-4" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>
              <button
                type="button"
                onClick={handleReviewContinue}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA]"
              >
                <span>{copy.step4PrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 5 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(6)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#082468] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0B3087]"
              >
                <span>{copy.step5PrimaryCta}</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 6 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA]"
              >
                <span>{copy.step6RestartCta}</span>
              </button>
              <button
                type="button"
                onClick={handleReturnToGrow}
                className="flex h-11 items-center justify-center rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA]"
              >
                <span>{copy.step6DoneCta}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
