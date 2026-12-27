import { ShieldCheck, Trophy } from 'lucide-react';
import type { ConfirmedSupplierContext } from '../../data/connectedContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type {
  CrossSellDecision,
  CrossSellDemoScenarioId,
} from '../../utils/crossSellEngine';

interface BizViewBandThreeProps {
  crossSellDecision: CrossSellDecision;
  scenarioId: CrossSellDemoScenarioId;
  hasRuntimeSupportDraft: boolean;
  caseAUnresolved?: boolean;
  caseBUnresolved?: boolean;
  confirmedConnectedContext?: ConfirmedSupplierContext | null;
  dismissCount?: number;
  cooldownActive?: boolean;
  onSelectScenario: (scenarioId: CrossSellDemoScenarioId) => void;
  onOpenCyberInsurance: () => void;
  onOpenConnectedContext?: () => void;
  onResolveIssue?: (caseId: 'case_a' | 'case_b') => void;
  onOpenMatrix?: () => void;
  onResetCrossSell?: () => void;
  onActionNotice: (message: string) => void;
}

export function BizViewBandThree({
  crossSellDecision,
  scenarioId,
  caseAUnresolved = false,
  caseBUnresolved = false,
  confirmedConnectedContext = null,
  onOpenCyberInsurance,
  onOpenConnectedContext,
  onResolveIssue,
  onActionNotice,
}: BizViewBandThreeProps) {
  const { t } = useLanguage();
  const recommendation = crossSellDecision.recommendation;
  const isCyber = recommendation?.id === 'cyber_insurance';
  const suppressedPendingOnly =
    (caseAUnresolved || scenarioId === 'case_a_unresolved') &&
    !caseBUnresolved &&
    scenarioId !== 'case_b_unresolved';

  return (
    <section
      id="grow-your-business"
      aria-label={`${t.bizview.growYourBusiness} / ${t.bizview.rewardZone}`}
      className="scroll-mt-32 space-y-5"
    >
      {/* Grow your business (reference 03) */}
      <div data-tour="grow-business">
        <div data-tour="grow-business-slot" className="scroll-mt-32">
          <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
            {t.bizview.growYourBusiness}
          </h2>

          {crossSellDecision.allowed && recommendation ? (
            <div className="mt-3">
              {/* Single eligible contextual recommendation */}
              <article className="flex flex-col justify-between rounded-[14px] border border-[#DCE5F5] bg-[#F4F6FA] p-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[12px] border border-[#D7E3F6] bg-[#E6EFFC]"
                    aria-hidden="true"
                  >
                    <ShieldCheck className="h-7 w-7 text-[#1349C5]" strokeWidth={1.75} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-[#5B6472]">
                      {isCyber ? t.bizview.cyberBadge : recommendation.badgeLabel}
                    </p>
                    <h3 className="mt-0.5 text-[16.5px] font-semibold leading-snug text-[#1A1F2C]">
                      {recommendation.title}
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#343B48]">
                      {isCyber ? t.bizview.cyberDesc : recommendation.observedDescription}
                    </p>
                  </div>
                </div>

                {/* Merchant situation + why this appears */}
                <div className="mt-3 rounded-[10px] border border-[#E2E9F7] bg-white px-3 py-2.5 text-[12px] leading-relaxed text-[#343B48]">
                  {recommendation.id === 'vendor_payments' && confirmedConnectedContext ? (
                    <p className="mb-1 font-semibold text-[#1A1F2C] tabular-nums">
                      {confirmedConnectedContext.supplierName} ·{' '}
                      {confirmedConnectedContext.amountFormatted} (
                      {confirmedConnectedContext.dueDate})
                    </p>
                  ) : null}
                  <p>
                    <span className="font-semibold text-[#1A1F2C]">
                      {t.bizview.whyThisAppears}
                    </span>
                    {isCyber ? t.bizview.cyberRelevance : recommendation.relevanceLabel}
                  </p>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  {recommendation.id === 'vendor_payments' &&
                  confirmedConnectedContext &&
                  onOpenConnectedContext ? (
                    <button
                      type="button"
                      onClick={onOpenConnectedContext}
                      className="inline-flex h-10 items-center justify-center rounded-[8px] bg-[#1349C5] px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
                    >
                      {t.bizview.reviewSupplierDetails}
                    </button>
                  ) : isCyber ? (
                    <button
                      type="button"
                      onClick={onOpenCyberInsurance}
                      className="inline-flex h-10 items-center justify-center rounded-[8px] bg-[#1349C5] px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-2"
                    >
                      {t.bizview.cyberCta}
                    </button>
                  ) : (
                    <span className="text-[12px] font-medium text-[#5B6472]">
                      {t.bizview.fullJourneyUnavailable}
                    </span>
                  )}
                  <span className="text-[11.5px] text-[#5B6472]">
                    {isCyber ? t.bizview.cyberNextHint : recommendation.nextActionHint}
                  </span>
                </div>
              </article>
            </div>
          ) : (
            /* Suppressed state — calm priority shift toward unresolved issue */
            <div className="mt-3 space-y-2 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4">
              <p className="text-[14.5px] font-semibold text-[#1A1F2C]">
                {t.bizview.recommendationsPaused}
              </p>
              <p className="text-[13px] leading-relaxed text-[#343B48]">
                {suppressedPendingOnly
                  ? t.bizview.suppressedPendingNotice
                  : crossSellDecision.statusSummary}
              </p>
              {onResolveIssue &&
                (caseAUnresolved ||
                  caseBUnresolved ||
                  scenarioId === 'case_a_unresolved' ||
                  scenarioId === 'case_b_unresolved') && (
                  <div className="flex flex-wrap gap-2">
                    {(caseAUnresolved || scenarioId === 'case_a_unresolved') && (
                      <button
                        type="button"
                        onClick={() => onResolveIssue('case_a')}
                        className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[#1349C5] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC]"
                      >
                        {t.bizview.reviewPendingPayment}
                      </button>
                    )}
                    {(caseBUnresolved || scenarioId === 'case_b_unresolved') && (
                      <button
                        type="button"
                        onClick={() => onResolveIssue('case_b')}
                        className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[#1349C5] bg-white px-3.5 text-[12.5px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC]"
                      >
                        {t.bizview.reviewSettlementDiff}
                      </button>
                    )}
                  </div>
                )}
              <p className="text-[11.5px] text-[#7B8494]">
                {t.bizview.promoHiddenNote}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reward zone banner (reference 03) */}
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          {t.bizview.rewardZone}
        </h2>

        <button
          type="button"
          onClick={() => onActionNotice(t.bizview.rewardsNotice)}
          aria-label={t.bizview.rewardZone}
          className="mt-3 flex h-[142px] w-full items-center justify-center rounded-[14px] bg-[#0B46C8] text-white shadow-[0_2px_8px_rgba(11,70,200,0.18)] transition-colors duration-150 hover:bg-[#0A3EB3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5] focus-visible:ring-offset-2"
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Trophy className="h-10 w-10 text-[#F5B301]" strokeWidth={1.8} />
          </div>
        </button>
      </div>
    </section>
  );
}
