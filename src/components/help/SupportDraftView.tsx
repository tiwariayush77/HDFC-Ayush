import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Info, Sparkles } from 'lucide-react';
import { CASE_A_TRANSACTION } from '../../data/caseA';
import { CASE_B_SETTLEMENT } from '../../data/caseB';

export type SupportDraftCaseId = 'case_a' | 'case_b';

interface SupportDraftViewProps {
  caseId: SupportDraftCaseId;
  returnLabel: string;
  note?: string;
  onChangeNote?: (note: string) => void;
  initialConfirmed?: boolean;
  isTourPreview?: boolean;
  onTourActionNotice?: (message: string) => void;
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

function getDraftPayload(caseId: SupportDraftCaseId): {
  title: string;
  classification: string;
  reference: string;
  fields: DraftField[];
  issueContext: string;
} {
  if (caseId === 'case_a') {
    return {
      title: 'Pending UPI payment inquiry',
      classification: CASE_A_TRANSACTION.classification,
      reference: CASE_A_TRANSACTION.reference,
      fields: [
        { label: 'Type', value: 'UPI payment' },
        { label: 'Reference', value: CASE_A_TRANSACTION.reference, tabular: true },
        { label: 'Date', value: CASE_A_TRANSACTION.date, tabular: true },
        { label: 'Time', value: CASE_A_TRANSACTION.time, tabular: true },
        { label: 'Amount', value: '₹150.00', tabular: true },
        { label: 'Mode', value: CASE_A_TRANSACTION.mode },
        { label: 'Outlet', value: CASE_A_TRANSACTION.outlet },
      ],
      issueContext:
        "The customer's account shows a debit, but final acquirer confirmation is not matched and settlement credit is pending.",
    };
  }

  return {
    title: 'Settlement discrepancy inquiry',
    classification: CASE_B_SETTLEMENT.classification,
    reference: CASE_B_SETTLEMENT.reference,
    fields: [
      { label: 'Type', value: 'Settlement credit' },
      { label: 'Reference', value: CASE_B_SETTLEMENT.reference, tabular: true },
      { label: 'Date', value: CASE_B_SETTLEMENT.date, tabular: true },
      {
        label: 'Gross eligible sales',
        value: CASE_B_SETTLEMENT.grossEligibleSalesFormatted,
        tabular: true,
      },
      {
        label: 'Verified deductions',
        value: CASE_B_SETTLEMENT.verifiedDeductionsFormatted,
        tabular: true,
      },
      {
        label: 'Expected net settlement',
        value: CASE_B_SETTLEMENT.expectedNetSettlementFormatted,
        tabular: true,
      },
      {
        label: 'Bank credit received',
        value: CASE_B_SETTLEMENT.bankCreditReceivedFormatted,
        tabular: true,
      },
      {
        label: 'Unmatched amount',
        value: CASE_B_SETTLEMENT.unmatchedAmountFormatted,
        tabular: true,
      },
    ],
    issueContext:
      'Bank credit is ₹122 below expected net settlement after accounting for verified deductions.',
  };
}

/**
 * Proposed context-prefilled support draft journey.
 * Carries Case A or Case B figures automatically so the merchant does not re-type them.
 * Final illustrative demo status is strictly "Awaiting Bank Verification" — simulated only.
 */
export function SupportDraftView({
  caseId,
  returnLabel,
  note,
  onChangeNote,
  initialConfirmed = false,
  isTourPreview = false,
  onTourActionNotice,
  onConfirmDraft,
  onCloseLocalPreview,
  onOpenSavedRequests,
  onBack,
  onOpenAskVyapar,
}: SupportDraftViewProps) {
  const payload = getDraftPayload(caseId);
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
    if (isTourPreview) {
      onTourActionNotice?.(
        'Saving requests is paused during the guided tour — exit the tour to try it.'
      );
      return;
    }
    setShowDemoStatus(true);
    onConfirmDraft?.(caseId);
  };

  return (
    <div
      className="fixed inset-y-0 inset-x-0 z-40 mx-auto flex w-full max-w-[430px] flex-col bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label="Prefilled support draft"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 shrink-0 border-b border-[#E6EAF2] bg-[#F8F9FC]">
        <div className="flex h-[56px] w-full items-center gap-2.5 px-4">
          <button
            type="button"
            onClick={onBack}
            aria-label={returnLabel}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1A1F2C] transition-colors duration-150 hover:bg-[#ECEFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <ArrowLeft className="h-[20px] w-[20px]" strokeWidth={2} />
          </button>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-[16.5px] font-semibold text-[#1A1F2C]">
              Support Request
            </h1>
            <p className="truncate text-[11.5px] font-medium text-[#5B6472]">
              Prefilled details · Not submitted to bank
            </p>
          </div>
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
              Support request details
            </p>
            <h2 className="mt-1 text-[17px] font-semibold text-[#1A1F2C]">
              {payload.title}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
              Reference details are filled in automatically so you don&apos;t have to re-type them.
            </p>
          </div>

          {showDemoStatus ? (
            /* Saved locally — clearly unsent, not a live bank ticket */
            <section
              aria-label="Saved support request status"
              className="space-y-4"
            >
              <div className="rounded-[14px] border border-[#E2D2B6] bg-[#FFFBF2] p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D9A75A] bg-white text-[#B45309]">
                    <Clock className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.05em] text-[#8A4A06]">
                      Request status
                    </p>
                    <h3 className="mt-1 text-[20px] font-bold text-[#1A1F2C]">
                      Saved · Not submitted to bank
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#343B48]">
                      Your request for{' '}
                      <span className="font-semibold tabular-nums">
                        {payload.reference}
                      </span>{' '}
                      has been saved here for your review. It has not been sent to HDFC Bank yet, and no ticket ID, assigned team, SLA, or SMS confirmation has been created.
                    </p>
                    {onOpenSavedRequests && (
                      <button
                        type="button"
                        onClick={onOpenSavedRequests}
                        className="mt-2.5 text-[12.5px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                      >
                        View saved requests
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
                <p className="text-[13px] font-semibold text-[#1A1F2C]">
                  Request summary
                </p>
                <dl className="mt-3 divide-y divide-[#EDF0F5] text-[13px]">
                  {payload.fields.map((field) => (
                    <div
                      key={field.label}
                      className="flex items-baseline justify-between gap-3 py-2"
                    >
                      <dt className="text-[#5B6472]">{field.label}</dt>
                      <dd
                        className={`font-semibold text-[#1A1F2C] ${
                          field.tabular ? 'tabular-nums' : ''
                        }`}
                      >
                        {field.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 border-t border-[#EDF0F5] pt-3 text-[12.5px] leading-relaxed text-[#343B48]">
                  <span className="font-semibold text-[#1A1F2C]">
                    Issue summary:{' '}
                  </span>
                  {payload.issueContext}
                </p>
                {merchantNote.trim() && (
                  <p className="mt-2 border-t border-[#EDF0F5] pt-2 text-[12.5px] leading-relaxed text-[#343B48]">
                    <span className="font-semibold text-[#1A1F2C]">
                      Your note:{' '}
                    </span>
                    {merchantNote.trim()}
                  </p>
                )}
              </div>

              <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F4F6FA] p-3.5 text-[12px] leading-relaxed text-[#5B6472]">
                Closing this saved request does not change the underlying payment or settlement status.
              </div>
            </section>
          ) : (
            /* Step 1: Review Prefilled Context */
            <section aria-label="Review prefilled details" className="space-y-4">
              <div
                data-tour="support-draft-card"
                className="scroll-mt-20 rounded-[14px] border border-[#E6EAF2] bg-white p-4"
              >
                <div className="flex items-center gap-2 text-[14px] font-semibold text-[#1A1F2C]">
                  <CheckCircle2 className="h-[18px] w-[18px] text-[#0B6B4F]" strokeWidth={2} />
                  <span>Prefilled reference details</span>
                </div>

                <dl className="mt-3 divide-y divide-[#EDF0F5] text-[13.5px]">
                  {payload.fields.map((field) => (
                    <div
                      key={field.label}
                      className="flex items-baseline justify-between gap-3 py-2.5"
                    >
                      <dt className="text-[#5B6472]">{field.label}</dt>
                      <dd
                        className={`font-semibold text-[#1A1F2C] ${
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
                <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                  Issue context
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#343B48] tabular-nums">
                  {payload.issueContext}
                </p>

                <label
                  htmlFor="merchant-draft-note"
                  className="mt-4 block text-[12.5px] font-medium text-[#5B6472]"
                >
                  Additional note (optional)
                </label>
                <textarea
                  id="merchant-draft-note"
                  rows={2}
                  value={merchantNote}
                  onChange={(e) => setMerchantNote(e.target.value)}
                  placeholder="Add any detail you want to keep with this request..."
                  className="mt-1.5 w-full resize-none rounded-[10px] border border-[#DCE3EE] bg-[#F5F7FA] p-3 text-[13px] text-[#1A1F2C] placeholder:text-[#7B8494] focus:border-[#1349C5] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E6EAF2] bg-[#F4F6FA] p-3.5 text-[12px] leading-relaxed text-[#5B6472]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={1.9} />
                <div>
                  <p className="font-semibold text-[#1A1F2C]">Before you save</p>
                  <p className="mt-0.5">
                    Saving keeps this request under Help &amp; Support → VIEW TICKETS so you can reopen or edit it anytime. Requests saved here are not submitted to HDFC Bank yet, and the underlying issue stays open.
                  </p>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Collapsed right-edge Ask Vyapar sparkle button preserving draft context */}
      <div
        className={`pointer-events-none fixed inset-x-0 z-30 ${
          showDemoStatus ? 'bottom-[184px]' : 'bottom-[82px]'
        }`}
      >
        <div className="mx-auto flex w-full max-w-[430px] justify-end">
          <button
            type="button"
            onClick={onOpenAskVyapar}
            aria-label="Ask Vyapar"
            className="pointer-events-auto ask-vyapar-gradient flex h-[44px] w-[46px] items-center justify-center rounded-l-full pl-1 text-white shadow-[0_6px_16px_rgba(11,76,224,0.28)] transition-transform duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-[19px] w-[19px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Bottom Sticky Action */}
      <footer className="sticky bottom-0 z-20 shrink-0 border-t border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3.5 pb-safe">
        <div className="flex w-full flex-col gap-2">
          {showDemoStatus ? (
            <>
              <button
                type="button"
                onClick={() => setShowDemoStatus(false)}
                className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-[#1349C5] bg-white px-4 text-[13.5px] font-semibold text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                Edit request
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
                  Close saved request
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
              Save request
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
