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
  COVER_PROTECTION_AREAS,
  CYBER_JOURNEY_STEPS,
  createDefaultBusinessDraft,
  getOriginLabel,
  INITIAL_CYBER_BUSINESS_DETAILS,
  NEXT_STEPS_IN_LIVE_JOURNEY,
  PARTNER_HANDOFF_DISCLOSURE,
  PUBLIC_PLAN_HIGHLIGHTS,
  SIMULATED_HANDOFF_STEPS,
  SUPPORTED_CYBER_PRODUCT_INFO,
  TOTAL_CYBER_JOURNEY_STEPS,
  validateBusinessDetails,
  type BusinessDetailsErrors,
  type CyberBusinessDetailsDraft,
  type CyberJourneyOrigin,
  type CyberJourneyStepNumber,
} from '../../data/cyberInsuranceJourney';
import type { CrossSellRecommendation } from '../../data/recommendations';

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
 * Embedded Cyber Insurance 6-step exploration journey inside HDFC SmartHub Vyapar.
 * - Prefills full merchant profile without provenance badges.
 * - Scopes publicly published HDFC ERGO Cyber Sachet information without inventing
 *   merchant-specific quotes, insurer assignments, or policy approvals.
 * - Falls back to a concise concept view for non-Cyber recommendations.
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
        aria-label={`${recommendation.title} details`}
      >
        <button
          type="button"
          aria-label={`Close ${recommendation.title} details`}
          onClick={onClose}
          className="fixed inset-0 bg-black/45"
        />

        <div className="relative z-10 mx-auto w-full max-w-[430px] rounded-t-[24px] bg-white px-5 pb-6 pt-3 shadow-[0_-8px_32px_rgba(16,24,40,0.2)] pb-safe">
          <div className="flex justify-center pb-3">
            <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[#D7E3F6] bg-[#E6EFFC] text-[#1349C5]"
                aria-hidden="true"
              >
                <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
              </span>
              <div>
                <p className="text-[11.5px] font-medium text-[#5B6472]">
                  {recommendation.sectionLabel} · {recommendation.badgeLabel}
                </p>
                <h2 className="text-[18px] font-bold text-[#1A1F2C]">
                  {recommendation.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          <div className="mt-4 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4">
            <p className="text-[14.5px] font-medium leading-relaxed text-[#1A1F2C]">
              {recommendation.observedDescription}
            </p>
          </div>

          <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#343B48]">
            <div className="rounded-[12px] border border-[#DCE5F5] bg-[#F6F8FD] p-3 text-[12.5px]">
              <p className="font-semibold text-[#1A1F2C]">Why this appears</p>
              <p className="mt-0.5 text-[#343B48]">{recommendation.relevanceLabel}</p>
            </div>
            <p className="text-[#454D5C]">{recommendation.optionalSummary}</p>
          </div>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleReturnToGrow}
              className="flex h-11 w-full items-center justify-center rounded-[10px] bg-[#1349C5] px-4 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
            >
              Back to Grow your business
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentMeta = CYBER_JOURNEY_STEPS[step - 1];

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
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setStep(3);
  };

  const handleReviewContinue = () => {
    if (!consentChecked) {
      setConsentError(
        'Please tick the confirmation box before continuing to the next step.'
      );
      return;
    }
    setConsentError(null);
    setStep(5);
  };

  const formattedMobile = draft.contactMobile.replace(/\D/g, '');
  const formattedPin = draft.pinCode.replace(/\D/g, '');

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Cyber Insurance — Step ${step} of ${TOTAL_CYBER_JOURNEY_STEPS}: ${currentMeta.heading}`}
    >
      <button
        type="button"
        aria-label="Close Cyber Insurance journey"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      <div className="relative z-10 mx-auto flex max-h-[92vh] w-full max-w-[430px] flex-col rounded-t-[24px] bg-white shadow-[0_-8px_36px_rgba(8,36,104,0.22)]">
        {/* Mobile drag handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        {/* Sticky Header */}
        <div className="shrink-0 border-b border-[#E6EAF2] px-5 pb-3 pt-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#D7E3F6] bg-[#E6EFFC] text-[#1349C5]"
                aria-hidden="true"
              >
                <ShieldCheck className="h-5 w-5" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11.5px] font-medium text-[#5B6472]">
                  {SUPPORTED_CYBER_PRODUCT_INFO.title} · {getOriginLabel(origin)}
                </p>
                <h2 className="text-[17px] font-bold leading-snug text-[#1A1F2C]">
                  {currentMeta.heading}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Cyber Insurance journey"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] transition-colors hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>

          {/* Compact 6-step progress indicator */}
          <div className="mt-3" aria-label={`Step ${step} of ${TOTAL_CYBER_JOURNEY_STEPS}`}>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-semibold text-[#1349C5] tabular-nums">
                Step {step} of {TOTAL_CYBER_JOURNEY_STEPS}
              </span>
              <span className="text-[#5B6472]">{currentMeta.shortLabel}</span>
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
                  {SUPPORTED_CYBER_PRODUCT_INFO.productType}
                </p>
                <h3 className="mt-1 text-[19px] font-bold leading-snug text-[#1A1F2C]">
                  {SUPPORTED_CYBER_PRODUCT_INFO.title}
                </h3>
                <p className="mt-2 text-[15px] font-medium leading-relaxed text-[#1A1F2C]">
                  {SUPPORTED_CYBER_PRODUCT_INFO.observedDescription}
                </p>
              </div>

              <p className="text-[13.5px] leading-relaxed text-[#343B48]">
                An optional business-protection cover listed under{' '}
                <span className="font-semibold text-[#1A1F2C]">Grow your business</span>.
                Review your business details and publicly available cover information
                before deciding whether to continue.
              </p>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                  Quick overview
                </p>
                <ul className="mt-2 space-y-1.5 text-[13px] text-[#343B48]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]" strokeWidth={2} />
                    <span>Your business and contact profile is ready to review.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]" strokeWidth={2} />
                    <span>Publicly described cyber protection details are explained clearly.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]" strokeWidth={2} />
                    <span>No payment or policy purchase happens here.</span>
                  </li>
                </ul>
              </div>

              {canReturnToAskVyapar && onReturnToAskVyapar && (
                <button
                  type="button"
                  onClick={onReturnToAskVyapar}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Return to Ask Vyapar conversation</span>
                </button>
              )}
            </div>
          )}

          {/* STEP 2 — Business Details (cleanly prefilled, zero provenance badges) */}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-[13px] leading-relaxed text-[#454D5C]">
                Check your business and contact details below. Edit any field if needed
                before continuing.
              </p>

              {/* Business profile group */}
              <div className="space-y-3 rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <h3 className="text-[13px] font-semibold text-[#1A1F2C]">
                  Business profile
                </h3>

                <div>
                  <label
                    htmlFor="cyber-business-name"
                    className="block text-[12.5px] font-medium text-[#343B48]"
                  >
                    Business name
                  </label>
                  <input
                    id="cyber-business-name"
                    type="text"
                    value={draft.businessName}
                    onChange={(e) => handleFieldChange('businessName', e.target.value)}
                    placeholder="Enter business name"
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="cyber-business-category"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      Business type
                    </label>
                    <select
                      id="cyber-business-category"
                      value={draft.businessCategory}
                      onChange={(e) =>
                        handleFieldChange('businessCategory', e.target.value)
                      }
                      className="mt-1 h-10 w-full rounded-[10px] border border-[#D4DAE4] bg-white px-3 text-[13.5px] text-[#1A1F2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/35"
                    >
                      {BUSINESS_CATEGORY_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="text-[12.5px] font-medium text-[#343B48]">
                      Locations
                    </p>
                    <div className="mt-1 flex h-10 items-center rounded-[10px] border border-[#E2E6EE] bg-[#F2F4F8] px-3 text-[13.5px] font-semibold tabular-nums text-[#343B48]">
                      {INITIAL_CYBER_BUSINESS_DETAILS.registeredLocations}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact details group */}
              <div className="space-y-3 rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <h3 className="text-[13px] font-semibold text-[#1A1F2C]">
                  Contact &amp; address
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="cyber-contact-name"
                      className="block text-[12.5px] font-medium text-[#343B48]"
                    >
                      Contact person
                    </label>
                    <input
                      id="cyber-contact-name"
                      type="text"
                      value={draft.contactName}
                      onChange={(e) => handleFieldChange('contactName', e.target.value)}
                      placeholder="Full name"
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
                      Mobile number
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
                      placeholder="10-digit number"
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
                      City
                    </label>
                    <input
                      id="cyber-city"
                      type="text"
                      value={draft.city}
                      onChange={(e) => handleFieldChange('city', e.target.value)}
                      placeholder="City"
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
                      PIN code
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
                      placeholder="6-digit PIN"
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
                <p>
                  We never request banking passwords, UPI PINs, OTPs, card numbers, or
                  CVVs here.
                </p>
              </div>
            </div>
          )}

          {/* STEP 3 — Cover Information (public HDFC ERGO Cyber Sachet basis, properly scoped) */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#CFE0F5] bg-[#F4F7FD] p-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#1349C5]">
                  Publicly described cyber protection
                </p>
                <p className="mt-1 text-[14.5px] font-semibold text-[#1A1F2C]">
                  {SUPPORTED_CYBER_PRODUCT_INFO.observedDescription}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#454D5C]">
                  Overview based on published HDFC ERGO Cyber Sachet information. Final
                  benefits depend on the specific plan selected for your business.
                </p>
              </div>

              {/* What this cover can help protect */}
              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  What this cover can help protect
                </h3>
                <ul className="mt-2.5 space-y-2.5">
                  {COVER_PROTECTION_AREAS.map((area) => (
                    <li key={area.title} className="flex items-start gap-2.5 text-[13px]">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#0B6B4F]"
                        strokeWidth={2}
                      />
                      <div>
                        <p className="font-semibold text-[#1A1F2C]">{area.title}</p>
                        <p className="mt-0.5 text-[12.5px] leading-relaxed text-[#454D5C]">
                          {area.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Published reference highlights */}
              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <h3 className="text-[13px] font-semibold text-[#1A1F2C]">
                  Published plan highlights
                </h3>
                <dl className="mt-2.5 grid grid-cols-1 gap-2.5 text-[12.5px] sm:grid-cols-2">
                  {PUBLIC_PLAN_HIGHLIGHTS.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[10px] border border-[#E6EAF2] bg-white px-3 py-2"
                    >
                      <dt className="text-[11.5px] text-[#5B6472]">{item.label}</dt>
                      <dd className="mt-0.5 font-semibold text-[#1A1F2C] tabular-nums">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Before you proceed */}
              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
                  <h3 className="text-[13px] font-semibold text-[#1A1F2C]">
                    Before you proceed
                  </h3>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#454D5C]">
                  Exact coverage, sum insured, exclusions, deductibles, and eligibility
                  depend on the selected product and final policy wording. Public plan
                  figures shown above are informational and do not represent a confirmed
                  quote or pre-approval.
                </p>
                <a
                  href={SUPPORTED_CYBER_PRODUCT_INFO.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 transition-opacity hover:opacity-80"
                >
                  <span>{SUPPORTED_CYBER_PRODUCT_INFO.officialSourceLabel}</span>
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
                  <span>Ask Vyapar about Cyber Insurance</span>
                </button>
              )}
            </div>
          )}

          {/* STEP 4 — Review Application */}
          {step === 4 && (
            <div className="space-y-4">
              {/* Business profile summary */}
              <div className="rounded-[14px] border border-[#E6EAF2] bg-[#F8F9FC] p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                    Business &amp; contact details
                  </h3>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[#1349C5] hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                  >
                    <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Edit</span>
                  </button>
                </div>

                <dl className="mt-2.5 divide-y divide-[#E6EAF2] text-[13px]">
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">Business name</dt>
                    <dd className="min-w-0 break-words text-right font-semibold text-[#1A1F2C]">
                      {draft.businessName.trim()}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">Business type</dt>
                    <dd className="min-w-0 break-words text-right font-medium text-[#1A1F2C]">
                      {draft.businessCategory}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">Registered locations</dt>
                    <dd className="min-w-0 text-right font-medium tabular-nums text-[#1A1F2C]">
                      {INITIAL_CYBER_BUSINESS_DETAILS.registeredLocations}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">Contact person</dt>
                    <dd className="min-w-0 break-words text-right font-medium text-[#1A1F2C]">
                      {draft.contactName.trim()}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">Mobile number</dt>
                    <dd className="min-w-0 text-right font-medium tabular-nums text-[#1A1F2C]">
                      {formattedMobile}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 py-2">
                    <dt className="shrink-0 text-[#5B6472]">City &amp; PIN</dt>
                    <dd className="min-w-0 break-words text-right font-medium tabular-nums text-[#1A1F2C]">
                      {draft.city.trim()}, {formattedPin}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Cover summary */}
              <div className="rounded-[14px] border border-[#DCE5F5] bg-[#F4F7FD] p-4">
                <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  Cover summary
                </h3>
                <p className="mt-1 text-[13.5px] font-medium text-[#1A1F2C]">
                  {SUPPORTED_CYBER_PRODUCT_INFO.title} —{' '}
                  {SUPPORTED_CYBER_PRODUCT_INFO.observedDescription}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#454D5C]">
                  Coverage limits and exclusions are confirmed in the insurer policy wording.
                </p>
              </div>

              {/* Consent checkbox */}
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
                    I have reviewed my details and understand that continuing previews
                    the partner handoff step. This is not policy acceptance, a purchase,
                    or a live insurance application.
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

          {/* STEP 5 — Partner Handoff (restrained banking-app treatment) */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#CFE0F5] bg-[#F4F7FD] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#1349C5] border border-[#D7E3F6]">
                    <ExternalLink className="h-4 w-4" strokeWidth={2} />
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#1A1F2C]">
                      Continuing to partner journey
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                      {PARTNER_HANDOFF_DISCLOSURE}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <p className="text-[13px] font-semibold text-[#1A1F2C]">
                  What happens in the partner flow
                </p>
                <ol className="mt-2.5 space-y-2.5 text-[13px] leading-relaxed text-[#343B48]">
                  {SIMULATED_HANDOFF_STEPS.map((line, index) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF3FC] text-[11px] font-bold text-[#1349C5] tabular-nums">
                        {index + 1}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3 text-[12.5px] leading-relaxed text-[#454D5C]">
                No insurer has been assigned, no policy or application number has been
                issued, and your account has not been charged.
              </div>
            </div>
          )}

          {/* STEP 6 — Journey Status */}
          {step === 6 && (
            <div className="space-y-4">
              <div className="rounded-[14px] border border-[#DCE5F5] bg-[#F4F7FD] p-4">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6EFFC] text-[#082468]">
                    <Info className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#1349C5]">
                      Preview complete · Not an active policy
                    </p>
                    <h3 className="mt-1 text-[17px] font-bold text-[#1A1F2C]">
                      Exploration journey finished
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                      You have reviewed the Cyber Insurance journey for{' '}
                      <span className="font-semibold text-[#1A1F2C]">
                        {draft.businessName.trim() ||
                          INITIAL_CYBER_BUSINESS_DETAILS.businessName}
                      </span>
                      . No policy is active, no application has been submitted, and no
                      payment was collected.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <h4 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  What would happen next
                </h4>
                <ol className="mt-2.5 space-y-2 text-[13px] leading-relaxed text-[#343B48]">
                  {NEXT_STEPS_IN_LIVE_JOURNEY.map((line, index) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2F4F8] text-[11px] font-bold text-[#343B48] tabular-nums">
                        {index + 1}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3 text-[12.5px] text-[#454D5C]">
                <span>Your BizView data and Ask Vyapar history are unchanged.</span>
                <a
                  href={SUPPORTED_CYBER_PRODUCT_INFO.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <span>Official product info</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={2} />
                </a>
              </div>

              {canReturnToAskVyapar && onReturnToAskVyapar && (
                <button
                  type="button"
                  onClick={onReturnToAskVyapar}
                  className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                >
                  <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Return to Ask Vyapar conversation</span>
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
                className="flex h-11 items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                Back to Grow your business
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Explore cover</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleStepTwoContinue}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Continue application</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Review details</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <Pencil className="h-4 w-4" strokeWidth={2} />
                <span>Back to edit</span>
              </button>
              <button
                type="button"
                onClick={handleReviewContinue}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Review and continue</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 5 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={2} />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => setStep(6)}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#082468] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0B3087] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          )}

          {step === 6 && (
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex h-11 items-center justify-center gap-1.5 rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors hover:bg-[#F4F6FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <span>Review details</span>
              </button>
              <button
                type="button"
                onClick={handleReturnToGrow}
                className="flex h-11 items-center justify-center gap-2 rounded-[10px] bg-[#1349C5] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
              >
                <span>Back to Grow your business</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
