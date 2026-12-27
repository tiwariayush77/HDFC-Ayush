import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Info, Sparkles } from 'lucide-react';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { CASE_B_SETTLEMENT } from '../../data/caseB';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSelector } from '../shell/LanguageSelector';

export type SupportDraftCaseId = 'case_a' | 'case_b';

interface SupportDraftViewProps {
  caseId: SupportDraftCaseId;
  returnLabel: string;
  note?: string;
  onChangeNote?: (note: string) => void;
  initialConfirmed?: boolean;
  onConfirmDraft?: (caseId: SupportDraftCaseId) => void;
  onCloseLocalPreview?: (caseId: SupportCaseIdCompat) => void;
  onOpenSavedRequests?: () => void;
  onBack: () => void;
  onOpenAskVyapar: () => void;
}

type SupportCaseIdCompat = SupportDraftCaseId;

interface DraftField {
  label: string;
  value: string;
  tabular?: boolean;
}

/**
 * Context-prefilled support draft journey, localised across all 9 languages.
 * Shows single honest local-only submission status ("Saved on this device · Not sent to HDFC Bank").
 */
export function SupportDraftView({
  caseId,
  returnLabel,
  note,
  onChangeNote,
  initialConfirmed = false,
  onConfirmDraft,
  onCloseLocalPreview,
  onOpenSavedRequests,
  onBack,
  onOpenAskVyapar,
}: SupportDraftViewProps) {
  const { t, ext } = useLanguage();
  const copy = ext.supportDraft;

  const isCaseA = caseId === 'case_a';
  const heading = isCaseA ? copy.headingCaseA : copy.headingCaseB;
  const issueType = isCaseA ? copy.issueTypeCaseA : copy.issueTypeCaseB;
  const issueStatus = isCaseA ? copy.issueStatusCaseA : copy.issueStatusCaseB;
  const reference = isCaseA
    ? CASE_A_TRANSACTION.reference
    : CASE_B_SETTLEMENT.reference;

  const fields: DraftField[] = isCaseA
    ? [
        { label: copy.issueTypeLabel, value: copy.issueTypeCaseA },
        { label: copy.referenceLabel, value: CASE_A_TRANSACTION.reference, tabular: true },
        { label: copy.dateLabel, value: CASE_A_TRANSACTION.date, tabular: true },
        { label: copy.amountLabel, value: '₹150.00', tabular: true },
        { label: copy.currentStatusLabel, value: ext.caseMeta.caseA.summaryStatus },
      ]
    : [
        { label: copy.issueTypeLabel, value: copy.issueTypeCaseB },
        { label: copy.referenceLabel, value: CASE_B_SETTLEMENT.reference, tabular: true },
        { label: copy.dateLabel, value: CASE_B_SETTLEMENT.date, tabular: true },
        {
          label: ext.reconciliation.grossSales,
          value: CASE_B_SETTLEMENT.grossEligibleSalesFormatted,
          tabular: true,
        },
        {
          label: ext.reconciliation.expectedNet,
          value: CASE_B_SETTLEMENT.expectedNetSettlementFormatted,
          tabular: true,
        },
        {
          label: ext.reconciliation.bankCredit,
          value: CASE_B_SETTLEMENT.bankCreditReceivedFormatted,
          tabular: true,
        },
        {
          label: ext.reconciliation.unmatchedGap,
          value: CASE_B_SETTLEMENT.unmatchedAmountFormatted,
          tabular: true,
        },
      ];

  const issueContext = isCaseA
    ? ext.caseMeta.caseA.merchantImplication
    : ext.caseMeta.caseB.merchantImplication;

  const [localNote, setLocalNote] = useState(note ?? '');
  const merchantNote = note !== undefined ? note : localNote;
  const setMerchantNote = (next: string) => {
    if (onChangeNote) {
      onChangeNote(next);
    } else {
      setLocalNote(next);
    }
  };
  const [showDemoStatus, setShowDemoStatus] = useState(initialConfirmed);

  useEffect(() => {
    setShowDemoStatus(initialConfirmed);
  }, [initialConfirmed, caseId]);

  const handleConfirm = () => {
    setShowDemoStatus(true);
    onConfirmDraft?.(caseId);
  };

  return (
    <div
      className="fixed inset-y-0 inset-x-0 z-40 mx-auto flex w-full max-w-[430px] flex-col bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label={heading}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 shrink-0 border-b border-[#E6EAF2] bg-[#F8F9FC]">
        <div className="flex h-[56px] w-full items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label={copy.backAria}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1A1F2C] transition-colors duration-150 hover:bg-[#ECEFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <ArrowLeft className="h-[20px] w-[20px]" strokeWidth={2} />
            </button>
            <div className="min-w-0 leading-tight">
              <h1 className="truncate text-[16px] font-semibold text-[#1A1F2C]">
                {heading}
              </h1>
              <p className="truncate text-[11px] font-medium text-[#5B6472]">
                {copy.notSubmittedHint}
              </p>
            </div>
          </div>
          <LanguageSelector variant="onLight" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div
          className={`w-full space-y-4 px-4 pt-5 ${
            showDemoStatus ? 'pb-48' : 'pb-28'
          }`}
        >
          {/* Merchant-facing request heading */}
          <div className="rounded-[14px] border border-[#D4E0F5] bg-[#F3F7FE] p-4">
            <p className="text-[12px] font-semibold text-[#1349C5]">
              {issueType}
            </p>
            <h2 className="mt-1 text-[17px] font-semibold text-[#1A1F2C] tabular-nums">
              {reference}
            </h2>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#343B48]">
              {copy.localOnlyBanner}
            </p>
          </div>

          {showDemoStatus ? (
            <section aria-label={copy.savedSuccessTitle} className="space-y-4">
              <div
                data-tour="support-draft-card"
                className="scroll-mt-20 rounded-[14px] border border-[#E2D2B6] bg-[#FFFBF2] p-5"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D9A75A] bg-white text-[#B45309]">
                    <Clock className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[18px] font-bold text-[#1A1F2C]">
                      {copy.savedSuccessTitle}
                    </h3>
                    <p className="mt-1 text-[12.5px] font-semibold text-[#8A4A06]">
                      {copy.submissionStatusValue}
                    </p>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#343B48]">
                      {copy.savedSuccessBody}
                    </p>
                    <p className="mt-2 text-[12.5px] font-medium text-[#B45309]">
                      {issueStatus}
                    </p>
                    {onOpenSavedRequests && (
                      <button
                        type="button"
                        onClick={onOpenSavedRequests}
                        className="mt-2.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                      >
                        {copy.viewSavedRequestsCta}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <p className="text-[13px] font-semibold text-[#1A1F2C]">
                  {copy.recordSummaryTitle}
                </p>
                <dl className="mt-3 divide-y divide-[#EDF0F5] text-[13px]">
                  {fields.map((field) => (
                    <div
                      key={field.label}
                      className="flex items-baseline justify-between gap-3 py-2"
                    >
                      <dt className="text-[#5B6472]">{field.label}</dt>
                      <dd
                        className={`text-right font-semibold text-[#1A1F2C] ${
                          field.tabular ? 'tabular-nums' : ''
                        }`}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 border-t border-[#EDF0F5] pt-3 text-[12.5px] leading-relaxed text-[#343B48]">
                  {issueContext}
                </p>
                {merchantNote.trim() && (
                  <p className="mt-2 border-t border-[#EDF0F5] pt-2 text-[12.5px] leading-relaxed text-[#343B48]">
                    <span className="font-semibold text-[#1A1F2C]">
                      {ext.savedRequests.notePrefix}:{' '}
                    </span>
                    {merchantNote.trim()}
                  </p>
                )}
              </div>
            </section>
          ) : (
            <section aria-label={copy.recordSummaryTitle} className="space-y-4">
              <div
                data-tour="support-draft-card"
                className="scroll-mt-20 rounded-[14px] border border-[#E6EAF2] bg-white p-4"
              >
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1A1F2C]">
                  <CheckCircle2 className="h-[18px] w-[18px] text-[#0B6B4F]" strokeWidth={2} />
                  <span>{copy.recordSummaryTitle}</span>
                </div>

                <dl className="mt-3 divide-y divide-[#EDF0F5] text-[13.5px]">
                  {fields.map((field) => (
                    <div
                      key={field.label}
                      className="flex items-baseline justify-between gap-3 py-2.5"
                    >
                      <dt className="text-[#5B6472]">{field.label}</dt>
                      <dd
                        className={`text-right font-semibold text-[#1A1F2C] ${
                          field.tabular ? 'tabular-nums' : ''
                        }`}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <p className="text-[13px] leading-relaxed text-[#343B48] tabular-nums">
                  {issueContext}
                </p>

                <label
                  htmlFor="merchant-draft-note"
                  className="mt-4 block text-[12.5px] font-medium text-[#5B6472]"
                >
                  {copy.noteLabel}
                </label>
                <textarea
                  id="merchant-draft-note"
                  rows={2}
                  value={merchantNote}
                  onChange={(e) => setMerchantNote(e.target.value)}
                  placeholder={copy.notePlaceholder}
                  className="mt-1.5 w-full resize-none rounded-[10px] border border-[#DCE3EE] bg-[#F5F7FA] p-3 text-[13px] text-[#1A1F2C] placeholder:text-[#7B8494] focus:border-[#1349C5] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E6EAF2] bg-[#F4F6FA] p-3.5 text-[12px] leading-relaxed text-[#5B6472]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={1.9} />
                <p>{copy.localOnlyBanner}</p>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Collapsed right-edge Ask Vyapar sparkle button */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-30 ${
          showDemoStatus ? 'bottom-[184px]' : 'bottom-[82px]'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[430px] justify-end">
          <button
            type="button"
            onClick={onOpenAskVyapar}
            aria-label={copy.askVyaparAboutDraft || t.common.askVyapar}
            className="pointer-events-auto ask-vyapar-gradient flex h-[44px] w-[46px] items-center justify-center rounded-l-full pl-1 text-white shadow-[0_6px_16px_rgba(11,76,224,0.28)] transition-transform duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-[19px] w-[19px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Bottom Sticky Action */}
      <footer
        data-tour-safe-bottom
        className="sticky bottom-0 z-20 shrink-0 border-t border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3.5 pb-safe"
      >
        <div className="flex w-full flex-col gap-2">
          {showDemoStatus ? (
            <>
              <button
                type="button"
                onClick={() => setShowDemoStatus(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#1349C5] bg-white px-4 text-[13.5px] font-semibold text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                {copy.reopenPreviewCta}
              </button>
              {onCloseLocalPreview && (
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoStatus(false);
                    onCloseLocalPreview(caseId);
                  }}
                  className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[13.5px] font-semibold text-[#343B48] transition-colors duration-150 hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                >
                  {copy.markClosedPreviewCta}
                </button>
              )}
              <button
                type="button"
                onClick={onBack}
                className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-[#0B3CB8] px-4 text-[13.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#093299] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3CB8]/50 focus-visible:ring-offset-2"
              >
                {returnLabel}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="flex h-12 w-full items-center justify-center rounded-[10px] bg-[#0B3CB8] px-5 text-[14.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#093299] active:bg-[#07277A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3CB8]/50 focus-visible:ring-offset-2"
            >
              {copy.saveLocallyCta}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
