import { ArrowLeft, BookOpen, PlayCircle, Sparkles } from 'lucide-react';
import { triggerTransactionReportDownload } from '../../utils/transactionReportCsv';

interface HelpReportsArticleViewProps {
  onBack: () => void;
  onOpenAskVyapar: () => void;
  onActionNotice: (message: string) => void;
}

const OBSERVED_REPORT_STEPS = [
  "Navigate to 'BizView'",
  "Go to 'Reports'",
  "Click on 'Transaction' to download the report",
  "Select 'Save report'",
  "Click on 'Proceed'",
] as const;

/**
 * Reproduces original 09_Help_Report_Guidance.png:
 * Verbatim steps 1–5, truncated custom-report lead-in, tutorial banner fallback,
 * collapsed right-edge Ask Vyapar button, and sticky Download Report Now CTA.
 */
export function HelpReportsArticleView({
  onBack,
  onOpenAskVyapar,
  onActionNotice,
}: HelpReportsArticleViewProps) {
  return (
    <div
      className="fixed inset-y-0 inset-x-0 z-40 mx-auto flex w-full max-w-[430px] flex-col bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label="Reports help article"
    >
      {/* Top Bar matching reference 09 */}
      <header className="sticky top-0 z-20 shrink-0 border-b border-[#E6EAF2] bg-[#F8F9FC]">
        <div className="flex h-[56px] w-full items-center gap-2.5 px-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1A1F2C] transition-colors duration-150 hover:bg-[#ECEFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <ArrowLeft className="h-[20px] w-[20px]" strokeWidth={2} />
          </button>
          <h1 className="truncate text-[17px] font-semibold text-[#1A1F2C]">
            Reports
          </h1>
        </div>
      </header>

      {/* Scrollable Article Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-5 px-4 pb-28 pt-5">
          {/* Article headline with vertical blue accent bar faithful to reference 09 */}
          <div className="flex gap-3.5">
            <span
              className="mt-0.5 w-[3px] shrink-0 rounded-full bg-[#1349C5]"
              aria-hidden="true"
            />
            <h2 className="text-[21px] font-bold leading-[1.3] tracking-[-0.015em] text-[#1A1F2C] md:text-[23px]">
              How do I download a transaction report?
            </h2>
          </div>

          <p className="text-[14px] leading-relaxed text-[#5B6472]">
            Watch how to download monthly and custom transaction reports
          </p>

          {/* Tutorial Banner — restrained typographic fallback (source photo cracked & occluded) */}
          <div
            className="overflow-hidden rounded-[12px] p-5 text-white shadow-[0_3px_12px_rgba(8,36,104,0.18)]"
            style={{
              background:
                'linear-gradient(125deg, #0D3598 0%, #0A2A78 58%, #081F5C 100%)',
            }}
          >
            <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/40 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white">
                  <BookOpen className="h-3.5 w-3.5" strokeWidth={1.9} />
                  <span>Explore now</span>
                </span>
                <p className="pt-1 text-[13px] text-white/85">
                  Watch how to download
                </p>
                <p className="text-[19px] font-bold leading-snug tracking-[-0.01em] text-white">
                  Business Reports
                  <br className="hidden sm:inline" /> on SmartHub Vyapar
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onActionNotice(
                  'The video walkthrough is not available here yet.'
                )
              }
              className="mt-4 inline-flex items-center gap-2 rounded-[6px] bg-white/12 px-3.5 py-2 text-[14px] font-semibold text-white transition-colors duration-150 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <span>Watch Now</span>
              <PlayCircle className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </div>

          {/* Numbered steps 1–5 */}
          <div className="space-y-3 text-[14px] leading-relaxed text-[#454D5C]">
            <p>To download last month&apos;s Transaction report, follow these steps:</p>

            <ol className="space-y-1.5 pl-1">
              {OBSERVED_REPORT_STEPS.map((step, index) => (
                <li key={step}>
                  {index + 1}. {step}
                </li>
              ))}
            </ol>

            <p className="pt-2 text-[13px] text-[#5B6472]">
              Custom date-range Transaction reports aren&apos;t available here yet. Use the button below to download a sample CSV summary.
            </p>
          </div>
        </div>
      </div>

      {/* Collapsed right-edge Ask Vyapar sparkle button matching reference 09 */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[82px] z-30">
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

      {/* Sticky bottom primary button matching reference 09 */}
      <footer className="sticky bottom-0 z-20 shrink-0 border-t border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3.5 pb-safe">
        <div className="w-full">
          <button
            type="button"
            onClick={() => {
              const file = triggerTransactionReportDownload();
              onActionNotice(
                `Downloaded ${file.filename} — sample summary only, not an official bank statement.`
              );
            }}
            className="flex h-12 w-full items-center justify-center rounded-[10px] bg-[#0B3CB8] px-5 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#093299] active:bg-[#07277A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3CB8]/50 focus-visible:ring-offset-2"
          >
            Download Report Now
          </button>
        </div>
      </footer>
    </div>
  );
}
