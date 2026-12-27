import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import type { TransactionStatusStep } from '../../data/caseA';
import { useLanguage } from '../../i18n/LanguageContext';

interface TransactionStatusTrackerProps {
  steps: TransactionStatusStep[];
  highlighted?: boolean;
}

function getStepVisual(state: TransactionStatusStep['state']) {
  switch (state) {
    case 'recorded':
    case 'confirmed_sample':
      return {
        Icon: CheckCircle2,
        nodeClass: 'border-[#0B6B4F] bg-[#EAF5F0] text-[#0B6B4F]',
        lineClass: 'bg-[#0B6B4F]/35',
        statusClass: 'text-[#0B6B4F]',
      };
    case 'not_matched':
      return {
        Icon: AlertCircle,
        nodeClass: 'border-[#B45309] bg-[#FEF4E7] text-[#B45309]',
        lineClass: 'bg-[#D8DEE8]',
        statusClass: 'text-[#B45309]',
      };
    case 'pending':
      return {
        Icon: Clock,
        nodeClass: 'border-[#64748B] bg-[#F1F4F8] text-[#5B6472]',
        lineClass: 'bg-transparent',
        statusClass: 'text-[#5B6472]',
      };
  }
}

/**
 * Reusable four-step transaction status tracker, localised across all 9 languages.
 */
export function TransactionStatusTracker({
  steps,
  highlighted = false,
}: TransactionStatusTrackerProps) {
  const { ext } = useLanguage();
  const s = ext.caseMeta.caseA.steps;
  const localizedSteps = [
    { label: s.initiatedLabel, detail: s.initiatedDetail, status: ext.tracker.recorded },
    { label: s.debitedLabel, detail: s.debitedDetail, status: ext.tracker.recorded },
    { label: s.acquirerLabel, detail: s.acquirerDetail, status: ext.tracker.notMatched },
    { label: s.settlementLabel, detail: s.settlementDetail, status: ext.tracker.pendingConfirmation },
  ];

  return (
    <div
      className={`rounded-[14px] border bg-white p-4 transition-colors duration-200 ${
        highlighted
          ? 'border-[#1349C5] ring-2 ring-[#1349C5]/15'
          : 'border-[#E6EAF2]'
      }`}
    >
      <h3 className="text-[15px] font-semibold text-[#1A1F2C]">
        {ext.tracker.heading}
      </h3>
      <p className="mt-1 text-[12.5px] leading-relaxed text-[#5B6472]">
        {ext.tracker.guidance}
      </p>

      <ol className="mt-5 space-y-0">
        {steps.map((step, index) => {
          const { Icon, nodeClass, lineClass, statusClass } = getStepVisual(step.state);
          const isLast = index === steps.length - 1;
          const localized = localizedSteps[index];

          return (
            <li key={step.stepNumber} className="relative flex gap-3.5 pb-5 last:pb-0">
              <div className="flex flex-col items-center">
                <span
                  className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${nodeClass}`}
                  aria-hidden="true"
                >
                  <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
                </span>
                {!isLast && (
                  <span
                    className={`mt-1 w-[2px] flex-1 ${lineClass}`}
                    aria-hidden="true"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="text-[14px] font-semibold text-[#1A1F2C]">
                    {step.stepNumber}. {localized?.label ?? step.label}
                  </p>
                  <span className={`text-[12.5px] font-semibold ${statusClass}`}>
                    {localized?.status ?? step.status}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5B6472]">
                  {localized?.detail ?? step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
