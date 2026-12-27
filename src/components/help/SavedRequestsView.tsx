import {
  ArrowLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import type {
  LocalSupportRequestRecord,
  SupportCaseId,
} from '../../utils/supportLifecycle';
import { LanguageSelector } from '../shell/LanguageSelector';

interface SavedRequestsViewProps {
  requests: LocalSupportRequestRecord[];
  caseAUnresolved: boolean;
  caseBUnresolved: boolean;
  onOpenRequest: (caseId: SupportCaseId) => void;
  onCloseLocalPreview: (caseId: SupportCaseId) => void;
  onBack: () => void;
}

/**
 * Local Support Requests view reachable from VIEW TICKETS in Help & Support.
 * Displays submission status exactly once ("Saved on this device · Not sent to HDFC Bank")
 * and separates it clearly from the underlying issue status.
 */
export function SavedRequestsView({
  requests,
  caseAUnresolved,
  caseBUnresolved,
  onOpenRequest,
  onCloseLocalPreview,
  onBack,
}: SavedRequestsViewProps) {
  const { ext } = useLanguage();
  const copy = ext.savedRequests;

  const isUnderlyingUnresolved = (caseId: SupportCaseId) =>
    caseId === 'case_a' ? caseAUnresolved : caseBUnresolved;

  return (
    <div
      className="fixed inset-y-0 inset-x-0 z-40 mx-auto flex w-full max-w-[430px] flex-col bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label={copy.title}
    >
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
              <h1 className="truncate text-[16.5px] font-semibold text-[#1A1F2C]">
                {copy.title}
              </h1>
              <p className="truncate text-[11px] font-medium text-[#5B6472]">
                {copy.notSentToBank}
              </p>
            </div>
          </div>
          <LanguageSelector variant="onLight" />
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-4 px-4 pb-16 pt-5">
          {/* Honest lifecycle boundary */}
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#D4E0F5] bg-[#F3F7FE] p-3.5 text-[12.5px] leading-relaxed text-[#343B48]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
            <p>{copy.localOnlyFooter}</p>
          </div>

          {requests.length === 0 ? (
            <div className="rounded-[14px] border border-[#E6EAF2] bg-white p-6 text-center">
              <FileText
                className="mx-auto h-8 w-8 text-[#9AA4B2]"
                strokeWidth={1.65}
              />
              <p className="mt-3 text-[15px] font-semibold text-[#1A1F2C]">
                {copy.emptyTitle}
              </p>
              <p className="mt-1 text-[13px] text-[#5B6472]">
                {copy.emptyBody}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((req) => {
                const unresolved = isUnderlyingUnresolved(req.caseId);
                const isCaseA = req.caseId === 'case_a';
                const localizedIssueType = isCaseA
                  ? ext.supportDraft.issueTypeCaseA
                  : ext.supportDraft.issueTypeCaseB;
                const localizedSummary = isCaseA
                  ? ext.caseMeta.caseA.merchantImplication
                  : ext.caseMeta.caseB.merchantImplication;
                const issueStatusText = unresolved
                  ? isCaseA
                    ? copy.issuePaymentNeedsAttention
                    : copy.issueSettlementNeedsAttention
                  : copy.issueClosedPreview;

                return (
                  <article
                    key={req.caseId}
                    className="space-y-3 rounded-[14px] border border-[#E6EAF2] bg-white p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11.5px] font-semibold text-[#1349C5]">
                          {localizedIssueType}
                        </p>
                        <h2 className="mt-0.5 text-[15.5px] font-semibold text-[#1A1F2C] tabular-nums">
                          {req.reference} · {req.amountFormatted}
                        </h2>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-1 text-[11px] font-semibold ${
                          req.status === 'saved_locally'
                            ? 'border-[#E2D2B6] bg-[#FFFBF2] text-[#8A4A06]'
                            : 'border-[#DCE3EE] bg-[#F5F7FA] text-[#5B6472]'
                        }`}
                      >
                        <Clock className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>
                          {req.status === 'saved_locally'
                            ? copy.savedOnDevice
                            : copy.issueClosedPreview}
                        </span>
                      </span>
                    </div>

                    <p className="text-[13px] leading-relaxed text-[#343B48]">
                      {localizedSummary}
                    </p>

                    {req.note.trim() && (
                      <div className="rounded-[10px] border border-[#EDF0F5] bg-[#F8F9FC] px-3 py-2 text-[12.5px] text-[#343B48]">
                        <span className="font-semibold text-[#1A1F2C]">
                          {copy.notePrefix}:{' '}
                        </span>
                        {req.note.trim()}
                      </div>
                    )}

                    {/* Single submission status line + separate issue status line */}
                    <div className="space-y-1.5 border-t border-[#EDF0F5] pt-2.5 text-[12px]">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[#5B6472]">{copy.submissionStatusLabel}</span>
                        <span className="text-right font-semibold text-[#1A1F2C]">
                          {copy.notSentToBank}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[#5B6472]">{copy.issueStatusLabel}</span>
                        <span
                          className={`text-right font-semibold ${
                            unresolved ? 'text-[#B45309]' : 'text-[#5B6472]'
                          }`}
                        >
                          {issueStatusText}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenRequest(req.caseId)}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-[#1349C5] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                      >
                        <span>{copy.openDraftCta}</span>
                        <ChevronRight className="h-4 w-4" strokeWidth={2} />
                      </button>

                      {req.savedLocally && (
                        <button
                          type="button"
                          onClick={() => onCloseLocalPreview(req.caseId)}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] border border-[#D4DAE4] bg-white px-3.5 text-[13px] font-semibold text-[#343B48] transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                        >
                          <XCircle className="h-4 w-4" strokeWidth={1.9} />
                          <span>{copy.closePreviewCta}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
