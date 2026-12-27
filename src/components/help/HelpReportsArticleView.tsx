import { ArrowLeft, Download, Info, Sparkles } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { triggerTransactionReportDownload } from '../../utils/transactionReportCsv';
import { LanguageSelector } from '../shell/LanguageSelector';

interface HelpReportsArticleViewProps {
  onBack: () => void;
  onOpenAskVyapar: () => void;
  onActionNotice: (message: string) => void;
}

/**
 * Transaction report help article:
 * - Localised across all 9 languages via ext.reportsArticle
 * - Non-functional "Watch Now" video CTA removed
 * - Clearly distinguishes sample CSV export from unavailable live bank reports
 */
export function HelpReportsArticleView({
  onBack,
  onOpenAskVyapar,
  onActionNotice,
}: HelpReportsArticleViewProps) {
  const { t, ext } = useLanguage();
  const copy = ext.reportsArticle;
  const steps = [copy.step1, copy.step2, copy.step3, copy.step4, copy.step5];

  return (
    <div
      className="fixed inset-y-0 inset-x-0 z-40 mx-auto flex w-full max-w-[430px] flex-col bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label={copy.title}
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
            <h1 className="truncate text-[17px] font-semibold text-[#1A1F2C]">
              {t.help.categories.reportsTitle}
            </h1>
          </div>
          <LanguageSelector variant="onLight" />
        </div>
      </header>

      {/* Scrollable Article Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="w-full space-y-5 px-4 pb-28 pt-5">
          {/* Article headline with vertical blue accent bar */}
          <div className="flex gap-3.5">
            <span
              className="mt-0.5 w-[3px] shrink-0 rounded-full bg-[#1349C5]"
              aria-hidden="true"
            />
            <h2 className="text-[21px] font-bold leading-[1.3] tracking-[-0.015em] text-[#1A1F2C] md:text-[23px]">
              {copy.title}
            </h2>
          </div>

          <p className="text-[14px] leading-relaxed text-[#5B6472]">
            {copy.subtitle}
          </p>

          {/* Steps card */}
          <section className="rounded-[14px] border border-[#E6EAF2] bg-white p-4">
            <h3 className="text-[14px] font-semibold text-[#1A1F2C]">
              {copy.stepsHeading}
            </h3>
            <ol className="mt-3 space-y-2 text-[14px] leading-relaxed text-[#343B48]">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          {/* Sample CSV available */}
          <section className="rounded-[14px] border border-[#C9D6EC] bg-[#F4F7FD] p-4">
            <h3 className="text-[14px] font-semibold text-[#1349C5]">
              {copy.availableNowHeading}
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#343B48]">
              {copy.sampleReportBody}
            </p>
          </section>

          {/* Unavailable live bank exports */}
          <section className="flex items-start gap-2.5 rounded-[12px] border border-[#E6EAF2] bg-[#F4F6FA] p-3.5 text-[13px] leading-relaxed text-[#5B6472]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={1.9} />
            <div>
              <p className="font-semibold text-[#1A1F2C]">
                {copy.unavailableHeading}
              </p>
              <p className="mt-0.5">{copy.unavailableBody}</p>
            </div>
          </section>

          <button
            type="button"
            onClick={onOpenAskVyapar}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{copy.askVyaparCta}</span>
          </button>
        </div>
      </div>

      {/* Collapsed right-edge Ask Vyapar sparkle button */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[82px] z-30">
        <div className="mx-auto flex w-full max-w-[430px] justify-end">
          <button
            type="button"
            onClick={onOpenAskVyapar}
            aria-label={t.common.askVyapar}
            className="pointer-events-auto ask-vyapar-gradient flex h-[44px] w-[46px] items-center justify-center rounded-l-full pl-1 text-white shadow-[0_6px_16px_rgba(11,76,224,0.28)] transition-transform duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2"
          >
            <Sparkles className="h-[19px] w-[19px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* Sticky bottom primary button */}
      <footer className="sticky bottom-0 z-20 shrink-0 border-t border-[#E6EAF2] bg-[#F8F9FC] px-4 py-3.5 pb-safe">
        <div className="w-full">
          <button
            type="button"
            onClick={() => {
              triggerTransactionReportDownload();
              onActionNotice(ext.notices.reportDownloaded);
            }}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#0B3CB8] px-5 text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#093299] active:bg-[#07277A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3CB8]/50 focus-visible:ring-offset-2"
          >
            <Download className="h-4 w-4" strokeWidth={2.2} />
            <span>{copy.downloadSampleCta}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
