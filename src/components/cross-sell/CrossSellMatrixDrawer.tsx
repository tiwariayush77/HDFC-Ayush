import { CheckCircle2, Info, RotateCcw, ShieldBan, X } from 'lucide-react';
import {
  CROSS_SELL_DEMO_SCENARIOS,
  MAX_DISMISSALS_BEFORE_SUPPRESS,
  type CrossSellDecision,
  type CrossSellDemoScenarioId,
} from '../../utils/crossSellEngine';

interface CrossSellMatrixDrawerProps {
  scenarioId: CrossSellDemoScenarioId;
  decision: CrossSellDecision;
  dismissCount: number;
  cooldownActive: boolean;
  onSelectScenario: (scenarioId: CrossSellDemoScenarioId) => void;
  onResetAll: () => void;
  onClose: () => void;
}

/**
 * Reviewer-only Decision Matrix Tester side panel (Stage 7.2D).
 * Hidden by default behind the collapsed "Recommendation safeguards" panel.
 * Updates the live Grow your business slot immediately on selection.
 */
export function CrossSellMatrixDrawer({
  scenarioId,
  decision,
  dismissCount,
  cooldownActive,
  onSelectScenario,
  onResetAll,
  onClose,
}: CrossSellMatrixDrawerProps) {
  const activeScenario =
    CROSS_SELL_DEMO_SCENARIOS.find((item) => item.id === scenarioId) ??
    CROSS_SELL_DEMO_SCENARIOS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Cross-sell decision matrix tester"
    >
      <button
        type="button"
        aria-label="Close decision matrix"
        onClick={onClose}
        className="fixed inset-0 bg-black/35"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[440px] flex-col bg-white shadow-[-8px_0_32px_rgba(8,36,104,0.18)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EDF0F5] px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-[15.5px] font-bold text-[#1A1F2C]">
              Decision Matrix Tester
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
              Reviewer-only · 15 deterministic scenarios
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close decision matrix"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#343B48] hover:bg-[#F2F4F8]"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {/* Live evaluation result for selected scenario */}
          <section
            aria-label="Active scenario evaluation"
            className={`rounded-[12px] border p-3.5 text-[12px] space-y-2.5 ${
              decision.allowed
                ? 'border-[#BCE0D2] bg-[#F2FAF6]'
                : 'border-[#E2D2B6] bg-[#FFFBF2]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#5B6472]">
                  Scenario {activeScenario.number} of{' '}
                  {CROSS_SELL_DEMO_SCENARIOS.length}
                </p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#1A1F2C]">
                  {activeScenario.label}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  decision.allowed
                    ? 'bg-[#0B6B4F] text-white'
                    : 'bg-[#B45309] text-white'
                }`}
              >
                {decision.allowed ? (
                  <>
                    <CheckCircle2 className="h-3 w-3" strokeWidth={2.2} />
                    <span>Displayed</span>
                  </>
                ) : (
                  <>
                    <ShieldBan className="h-3 w-3" strokeWidth={2.2} />
                    <span>Suppressed</span>
                  </>
                )}
              </span>
            </div>

            <div className="space-y-1 border-t border-black/10 pt-2 text-[#343B48]">
              <p>
                <strong className="font-semibold text-[#1A1F2C]">
                  Selected recommendation:{' '}
                </strong>
                {decision.recommendation
                  ? `${decision.recommendation.title} (${decision.recommendation.badgeLabel})`
                  : 'None'}
              </p>
              <p>
                <strong className="font-semibold text-[#1A1F2C]">Reason: </strong>
                {decision.eligibilityExplanation}
              </p>
              <p>
                <strong className="font-semibold text-[#1A1F2C]">
                  Home slot result:{' '}
                </strong>
                {decision.allowed && decision.recommendation
                  ? `Showing 1 card (${decision.recommendation.title}).`
                  : 'Offers kept out of the way — reason-specific notice shown.'}
              </p>
            </div>

            <details className="border-t border-black/10 pt-2">
              <summary className="cursor-pointer text-[11.5px] font-semibold text-[#1349C5]">
                Inputs used ({decision.inputsUsed.length})
              </summary>
              <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#5B6472] tabular-nums">
                {decision.inputsUsed.map((line) => (
                  <li key={line}>• {line}</li>
                ))}
              </ul>
            </details>
          </section>

          {/* Session state strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#E6EAF2] bg-[#F8F9FC] px-3 py-2 text-[11.5px] text-[#5B6472]">
            <span className="tabular-nums">
              Dismissals: <strong>{dismissCount}/{MAX_DISMISSALS_BEFORE_SUPPRESS}</strong> · Cooldown:{' '}
              <strong>{cooldownActive ? 'on' : 'off'}</strong>
            </span>
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1 font-semibold text-[#1349C5] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Reset state</span>
            </button>
          </div>

          {/* 15 selectable scenarios */}
          <div>
            <p className="mb-2 text-[12px] font-semibold text-[#1A1F2C]">
              Select scenario (updates BizView slot immediately)
            </p>
            <ul className="space-y-1.5">
              {CROSS_SELL_DEMO_SCENARIOS.map((item) => {
                const isSelected = item.id === scenarioId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectScenario(item.id)}
                      className={`flex w-full items-start justify-between gap-2 rounded-[10px] border px-3 py-2.5 text-left transition-colors ${
                        isSelected
                          ? 'border-[#1349C5] bg-[#EEF3FC]'
                          : 'border-[#E6EAF2] bg-white hover:border-[#B5C0D2] hover:bg-[#F8F9FC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                          {item.number}. {item.label}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[#5B6472]">
                          {item.expectedOutcome}
                        </p>
                      </div>
                      {isSelected && (
                        <span className="mt-0.5 shrink-0 text-[10.5px] font-bold text-[#1349C5]">
                          Active
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Session simulation disclaimer */}
          <div className="flex items-start gap-2 rounded-[10px] border border-[#E2E6EE] bg-[#F5F7FA] p-2.5 text-[11px] leading-relaxed text-[#5B6472]">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1349C5]" strokeWidth={2} />
            <p>
              Session-level simulation only — separate from persistent user
              preferences. No real HDFC eligibility, credit approval, or product
              terms are implied.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
