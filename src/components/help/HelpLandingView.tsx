import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  CreditCard,
  FileSearch,
  IndianRupee,
  Landmark,
  Search,
  Sparkles,
  User,
  Volume2,
} from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { evaluateHelpSearch } from '../../utils/helpSearch';
import { LanguageSelector } from '../shell/LanguageSelector';

interface HelpLandingViewProps {
  onBack: () => void;
  onOpenReports: () => void;
  onOpenAskVyapar: () => void;
  onActionNotice: (message: string) => void;
  onOpenCaseAResolver?: () => void;
  onOpenCaseBResolver?: () => void;
  onAskAboutInsurance?: () => void;
  onOpenSavedRequests?: () => void;
  savedRequestCount?: number;
}

interface HelpCategory {
  id: string;
  title: string;
  subtitle: string;
  keywords: string[];
  Icon: typeof User;
  isCircleRupee?: boolean;
}

/**
 * Reproduces original Help & Support Landing with global 9-language localisation.
 */
export function HelpLandingView({
  onBack,
  onOpenReports,
  onOpenAskVyapar,
  onActionNotice,
  onOpenCaseAResolver,
  onOpenCaseBResolver,
  onAskAboutInsurance,
  onOpenSavedRequests,
  savedRequestCount = 0,
}: HelpLandingViewProps) {
  const { t, ext } = useLanguage();
  const [query, setQuery] = useState('');

  const helpCategories: HelpCategory[] = useMemo(
    () => [
      {
        id: 'profile',
        title: t.help.categories.profileTitle,
        subtitle: t.help.categories.profileSub,
        keywords: ['profile', 'email', 'gstin', 'me code', 'tid', 'staff'],
        Icon: User,
      },
      {
        id: 'payments',
        title: t.help.categories.paymentsTitle,
        subtitle: t.help.categories.paymentsSub,
        keywords: ['payments', 'link', 'qr', 'transaction', 'transactions', 'upi'],
        Icon: IndianRupee,
        isCircleRupee: true,
      },
      {
        id: 'settlements',
        title: t.help.categories.settlementsTitle,
        subtitle: t.help.categories.settlementsSub,
        keywords: ['settlement', 'settlements', 'instant', 'payout', 'credit'],
        Icon: Landmark,
      },
      {
        id: 'reports',
        title: t.help.categories.reportsTitle,
        subtitle: t.help.categories.reportsSub,
        keywords: ['report', 'reports', 'download', 'mpr', 'transaction report', 'monthly', 'custom'],
        Icon: FileSearch,
      },
      {
        id: 'pos',
        title: t.help.categories.posTitle,
        subtitle: t.help.categories.posSub,
        keywords: ['pos', 'mpos', 'device', 'paper', 'terminal', 'card'],
        Icon: CreditCard,
      },
      {
        id: 'soundbox',
        title: t.help.categories.soundboxTitle,
        subtitle: t.help.categories.soundboxSub,
        keywords: ['soundbox', 'qr', 'upi qr', 'speaker'],
        Icon: Volume2,
      },
    ],
    [t],
  );

  const searchResult = useMemo(
    () => evaluateHelpSearch(query, helpCategories),
    [query, helpCategories],
  );

  const filteredCategories = useMemo(
    () => helpCategories.filter((cat) => searchResult.matchedCategoryIds.includes(cat.id)),
    [helpCategories, searchResult.matchedCategoryIds],
  );

  const {
    tooShort,
    matchesReportArticle,
    matchesCaseA,
    matchesCaseB,
    matchesInsurance,
  } = searchResult;

  const hasDirectHelpMatches =
    matchesReportArticle ||
    (matchesCaseA && Boolean(onOpenCaseAResolver)) ||
    (matchesCaseB && Boolean(onOpenCaseBResolver)) ||
    (matchesInsurance && Boolean(onAskAboutInsurance));

  return (
    <div
      className="fixed inset-x-0 inset-y-0 z-40 mx-auto w-full max-w-[430px] overflow-y-auto bg-[#F8F9FC] sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="region"
      aria-label={t.help.title}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-20 border-b border-[#EDF0F5] bg-[#F8F9FC]">
        <div className="flex h-[58px] w-full items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label={t.common.back}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1A1F2C] transition-colors duration-150 hover:bg-[#ECEFF5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <ArrowLeft className="h-[20px] w-[20px]" strokeWidth={2} />
            </button>
            <h1 className="truncate text-[17px] font-semibold text-[#1A1F2C]">
              {t.help.title}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (onOpenSavedRequests) {
                  onOpenSavedRequests();
                } else {
                  onActionNotice(t.help.noLiveTicketsNotice);
                }
              }}
              className="shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              {savedRequestCount > 0
                ? `${t.help.viewTickets} (${savedRequestCount})`
                : t.help.viewTickets}
            </button>
            <LanguageSelector variant="onLight" />
          </div>
        </div>
      </header>

      <div className="w-full px-4 pb-24 pt-6">
        <h2 className="text-center text-[18px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          {t.help.questionHeading}
        </h2>

        {/* Search input */}
        <div className="mt-5 flex h-12 items-center gap-2.5 rounded-[10px] border border-[#E6EAF2] bg-[#F1F2F6] px-3.5 focus-within:border-[#1349C5] focus-within:bg-white">
          <Search className="h-[19px] w-[19px] shrink-0 text-[#6F7682]" strokeWidth={1.85} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.help.searchPlaceholder}
            aria-label={t.help.searchAria}
            className="w-full bg-transparent text-[14px] text-[#1A1F2C] placeholder:text-[#7D8490] focus:outline-none"
          />
        </div>

        {/* Short query guidance */}
        {tooShort && (
          <div className="mt-4 rounded-[12px] border border-[#E6EAF2] bg-white px-4 py-3 text-center text-[13px] text-[#5B6472]">
            {t.help.tooShort}
          </div>
        )}

        {/* Direct self-service matches so merchants do not hunt through unrelated categories */}
        {hasDirectHelpMatches && (
          <div className="mt-3 space-y-2">
            {matchesCaseA && onOpenCaseAResolver && (
              <button
                type="button"
                onClick={onOpenCaseAResolver}
                className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#E2D2B6] bg-[#FFFBF2] px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FFF5E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-[#8A4A06]">
                    {ext.activityFeed.pendingUpiTitle} · {ext.helpExt.directMatchLabel}
                  </p>
                  <p className="truncate text-[13.5px] font-medium text-[#1A1F2C]">
                    UPI-CASE-A-001 (₹150.00) · {ext.caseMeta.caseA.summaryStatus}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#8A4A06]" strokeWidth={2} />
              </button>
            )}

            {matchesCaseB && onOpenCaseBResolver && (
              <button
                type="button"
                onClick={onOpenCaseBResolver}
                className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#C9D6EC] bg-[#F4F7FD] px-4 py-3 text-left transition-colors duration-150 hover:bg-[#EAF0FB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-[#1349C5]">
                    {ext.activityFeed.settlementDiffTitle} · {ext.helpExt.directMatchLabel}
                  </p>
                  <p className="truncate text-[13.5px] font-medium text-[#1A1F2C]">
                    ST-241224-018 · {ext.caseMeta.caseB.summaryStatus}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
              </button>
            )}

            {matchesReportArticle && (
              <button
                type="button"
                onClick={onOpenReports}
                className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#C9D6EC] bg-white px-4 py-3 text-left transition-colors duration-150 hover:bg-[#F3F7FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-[#1349C5]">
                    {ext.helpExt.reportTitle}
                  </p>
                  <p className="truncate text-[13.5px] font-medium text-[#1A1F2C]">
                    {ext.helpExt.reportDesc}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
              </button>
            )}

            {matchesInsurance && onAskAboutInsurance && (
              <button
                type="button"
                onClick={onAskAboutInsurance}
                className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#C9D6EC] bg-white px-4 py-3 text-left transition-colors duration-150 hover:bg-[#F3F7FE] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <div className="min-w-0">
                  <p className="text-[11.5px] font-semibold text-[#1349C5]">
                    {ext.recommendations.cyber_insurance.title} · {t.common.askVyapar}
                  </p>
                  <p className="truncate text-[13.5px] font-medium text-[#1A1F2C]">
                    {ext.recommendations.cyber_insurance.title} &amp; {ext.recommendations.dukandar_suraksha.title}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
              </button>
            )}
          </div>
        )}

        {/* Exact 2x3 category grid matching reference 08 */}
        {tooShort ? null : filteredCategories.length === 0 ? (
          hasDirectHelpMatches ? null : (
            <div className="mt-6 rounded-[14px] border border-[#E6EAF2] bg-white p-6 text-center">
              <p className="text-[14px] font-semibold text-[#1A1F2C]">
                {ext.helpExt.emptyHeading}
              </p>
              <p className="mt-1 text-[13px] text-[#5B6472]">
                {ext.helpExt.emptyBody}
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenReports}
                  className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[#C9D6EC] bg-[#F4F7FD] px-3 text-[12.5px] font-semibold text-[#1349C5] hover:bg-[#E7EFFC]"
                >
                  {ext.helpExt.tryReportCta}
                </button>
                {query.trim() && (
                  <button
                    type="button"
                    onClick={onOpenAskVyapar}
                    className="inline-flex h-9 items-center justify-center rounded-[8px] bg-[#1349C5] px-3 text-[12.5px] font-semibold text-white hover:bg-[#0F3DAA]"
                  >
                    {ext.helpExt.askForTopic.replace('{query}', query.trim())}
                  </button>
                )}
              </div>
            </div>
          )
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {filteredCategories.map(({ id, title, subtitle, Icon, isCircleRupee }) => (
              <button
                key={id}
                type="button"
                data-tour={id === 'reports' ? 'help-reports-card' : undefined}
                onClick={() => {
                  if (id === 'reports') {
                    onOpenReports();
                  } else {
                    onActionNotice(ext.helpExt.unavailableNotice);
                  }
                }}
                className="flex min-h-[148px] flex-col items-center justify-center rounded-[14px] border border-[#E7E9EF] bg-[#F1F2F6] px-2.5 py-5 text-center transition-colors duration-150 hover:border-[#CFD6E3] hover:bg-white active:bg-[#EDF0F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40 sm:px-3"
              >
                <span className="flex h-10 w-10 items-center justify-center">
                  {isCircleRupee ? (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border-[1.75px] border-[#1349C5] text-[#1349C5]">
                      <Icon className="h-[19px] w-[19px]" strokeWidth={1.9} />
                    </span>
                  ) : (
                    <Icon className="h-[30px] w-[30px] text-[#1349C5]" strokeWidth={1.65} />
                  )}
                </span>
                <p className="mt-3 text-[15px] font-semibold leading-snug text-[#1A1F2C]">
                  {title}
                </p>
                <p className="mt-1.5 text-[12px] leading-snug text-[#5B6472]">
                  {subtitle}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Collapsed right-edge Ask Vyapar sparkle button matching reference 08 */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30">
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
    </div>
  );
}
