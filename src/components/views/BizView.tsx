import { Compass } from 'lucide-react';
import { BizViewBandFour } from '../bizview/BizViewBandFour';
import { BizViewBandOne } from '../bizview/BizViewBandOne';
import { BizViewBandThree } from '../bizview/BizViewBandThree';
import { BizViewBandTwo } from '../bizview/BizViewBandTwo';
import { DailyClosingStrip } from '../closing/DailyClosingStrip';
import type { ConfirmedSupplierContext } from '../../data/connectedContext';
import type {
  ClosingScheduleState,
  MerchantPersonaId,
} from '../../data/dailyClosing';
import type { NavTabId } from '../../types/shell';
import type {
  CrossSellDecision,
  CrossSellDemoScenarioId,
} from '../../utils/crossSellEngine';

interface BizViewProps {
  crossSellDecision: CrossSellDecision;
  scenarioId: CrossSellDemoScenarioId;
  hasRuntimeSupportDraft: boolean;
  onSelectScenario: (scenarioId: CrossSellDemoScenarioId) => void;
  onOpenCyberInsurance: () => void;
  onSelectTab: (tab: NavTabId) => void;
  onActionNotice: (message: string) => void;
  onStartTour?: () => void;
  closingPersonaId: MerchantPersonaId;
  closingSchedule: ClosingScheduleState;
  reviewedStaffIds: Record<string, boolean>;
  onSelectClosingPersona: (personaId: MerchantPersonaId) => void;
  onOpenClosingSummary: () => void;
  onOpenClosingSchedule: () => void;
  onOpenWhatsAppPreview: () => void;
  confirmedConnectedContext: ConfirmedSupplierContext | null;
  onOpenConnectedContext: () => void;
  onResolveIssue?: (caseId: 'case_a' | 'case_b') => void;
  onOpenReportsGuide?: () => void;
  caseAUnresolved?: boolean;
  caseBUnresolved?: boolean;
  dismissCount?: number;
  cooldownActive?: boolean;
  onOpenMatrix?: () => void;
  onResetCrossSell?: () => void;
}

/**
 * Continuous four-band BizView dashboard reproducing HDFC SmartHub Vyapar
 * references 01, 02, 03, and 04 on a single scrollable screen.
 */
export function BizView({
  crossSellDecision,
  scenarioId,
  hasRuntimeSupportDraft,
  onSelectScenario,
  onOpenCyberInsurance,
  onSelectTab,
  onActionNotice,
  onStartTour,
  closingPersonaId,
  closingSchedule,
  reviewedStaffIds,
  onSelectClosingPersona,
  onOpenClosingSummary,
  onOpenClosingSchedule,
  onOpenWhatsAppPreview,
  confirmedConnectedContext,
  onOpenConnectedContext,
  onResolveIssue,
  onOpenReportsGuide,
  caseAUnresolved = false,
  caseBUnresolved = false,
  dismissCount,
  cooldownActive,
  onOpenMatrix,
  onResetCrossSell,
}: BizViewProps) {
  const handleGoToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const suppressPromotions = !crossSellDecision.allowed;

  return (
    <div className="space-y-6">
      {onStartTour && (
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-[#DCE5F5] bg-[#F4F7FD] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2 text-[12.5px] text-[#343B48]">
            <Compass className="h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={1.9} />
            <span className="leading-snug sm:truncate">
              <strong className="font-semibold text-[#1A1F2C]">First time here?</strong>{' '}
              60-sec walkthrough of key updates.
            </span>
          </div>
          <button
            type="button"
            onClick={onStartTour}
            className="shrink-0 whitespace-nowrap rounded-[8px] border border-[#1349C5] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1349C5] transition-colors hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            Start Tour
          </button>
        </div>
      )}

      <BizViewBandOne
        suppressPromotions={suppressPromotions}
        onOpenTransactions={() => onSelectTab('transaction')}
        onOpenSettlements={() => onSelectTab('settlements')}
        onActionNotice={onActionNotice}
      />

      <DailyClosingStrip
        personaId={closingPersonaId}
        schedule={closingSchedule}
        reviewedStaffIds={reviewedStaffIds}
        onSelectPersona={onSelectClosingPersona}
        onOpenSummary={onOpenClosingSummary}
        onOpenSchedule={onOpenClosingSchedule}
        onOpenWhatsAppPreview={onOpenWhatsAppPreview}
        confirmedContext={confirmedConnectedContext}
        onOpenConnectedContext={onOpenConnectedContext}
      />

      <BizViewBandTwo
        suppressPromotions={suppressPromotions}
        onOpenReportsGuide={onOpenReportsGuide}
        onActionNotice={onActionNotice}
      />

      <BizViewBandThree
        crossSellDecision={crossSellDecision}
        scenarioId={scenarioId}
        hasRuntimeSupportDraft={hasRuntimeSupportDraft}
        caseAUnresolved={caseAUnresolved}
        caseBUnresolved={caseBUnresolved}
        confirmedConnectedContext={confirmedConnectedContext}
        dismissCount={dismissCount}
        cooldownActive={cooldownActive}
        onSelectScenario={onSelectScenario}
        onOpenCyberInsurance={onOpenCyberInsurance}
        onOpenConnectedContext={onOpenConnectedContext}
        onResolveIssue={onResolveIssue}
        onOpenMatrix={onOpenMatrix}
        onResetCrossSell={onResetCrossSell}
        onActionNotice={onActionNotice}
      />

      <BizViewBandFour
        onGoToTop={handleGoToTop}
        onActionNotice={onActionNotice}
      />
    </div>
  );
}
