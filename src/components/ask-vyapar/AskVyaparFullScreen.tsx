import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  History,
  MapPin,
  MessageCircleQuestion,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { BIZVIEW_BASELINE } from '../../data/baseline';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import type {
  ActiveScreenContextId,
  AskVyaparActionId,
  AskVyaparMessage,
  ScreenAssistantContext,
} from '../../types/askVyapar';
import {
  FULL_SCREEN_TRY_ASKING,
  getLocalizedScreenLabel,
} from '../../utils/askVyaparEngine';
import { LanguageSelector } from '../shell/LanguageSelector';
import { AskVyaparActivityFeed } from './AskVyaparActivityFeed';
import { AskVyaparConversation } from './AskVyaparConversation';
import type { PreviousConversationSummary } from './AskVyaparHalfSheet';

interface AskVyaparFullScreenProps {
  context: ScreenAssistantContext;
  viewingContextId: ActiveScreenContextId;
  messages: AskVyaparMessage[];
  previousConversations: PreviousConversationSummary[];
  onSelectConversation: (contextId: ActiveScreenContextId | null) => void;
  onSendQuery: (query: string) => void;
  onAction: (actionId: AskVyaparActionId) => void;
  onBackToHalfSheet: () => void;
  onClose: () => void;
  onActionNotice: (message: string) => void;
}

/**
 * Approved Ask Vyapar Full-Screen Conversation View.
 */
export function AskVyaparFullScreen({
  context,
  viewingContextId,
  messages,
  previousConversations,
  onSelectConversation,
  onSendQuery,
  onAction,
  onBackToHalfSheet,
  onClose,
  onActionNotice,
}: AskVyaparFullScreenProps) {
  const { language, t, ext } = useLanguage();
  const [input, setInput] = useState('');
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);

  const isViewingPrevious = viewingContextId !== context.screenId;
  const viewingLabel = getLocalizedScreenLabel(viewingContextId, language);

  const tryAskingChips =
    language === 'en'
      ? FULL_SCREEN_TRY_ASKING
      : [
          t.askVyapar.suggestions.pendingPayments,
          t.askVyapar.suggestions.explainSettlement,
          t.askVyapar.suggestions.summariseCollections,
          t.askVyapar.suggestions.protectFraud,
          t.askVyapar.suggestions.reportHelp,
        ];

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendQuery(trimmed);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 mx-auto w-full max-w-[430px] overflow-x-hidden overflow-y-auto bg-white sm:shadow-[0_0_0_1px_#DCE2EC]"
      role="dialog"
      aria-modal="true"
      aria-label={t.askVyapar.fabLabel}
    >
      {/* Sticky full-screen header */}
      <header
        data-tour="ask-fullscreen-header"
        className="sticky top-0 z-20 border-b border-[#EDF0F5] bg-white"
      >
        <div className="flex h-[58px] w-full items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHalfSheet}
              aria-label={t.common.back}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#1A1F2C] transition-colors duration-150 hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <ArrowLeft className="h-[20px] w-[20px]" strokeWidth={2} />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <Sparkles className="h-[19px] w-[19px] shrink-0 text-[#1349C5]" strokeWidth={2} />
              <h1 className="truncate text-[17px] font-bold text-[#1A1F2C]">
                {t.askVyapar.fabLabel}
              </h1>
              <span className="hidden rounded-[6px] border border-[#C9D6EC] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1349C5] sm:inline-flex">
                {context.screenLabel}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <LanguageSelector variant="onLight" />
            <button
              type="button"
              onClick={() => setShowHistoryPanel((prev) => !prev)}
              aria-label={t.askVyapar.previousChats}
              aria-expanded={showHistoryPanel}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <History className="h-[19px] w-[19px]" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.askVyapar.closeAria}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <X className="h-[20px] w-[20px]" strokeWidth={2} />
            </button>
          </div>
        </div>
      </header>

      <div className="w-full space-y-5 px-4 pb-12 pb-safe pt-5">
        {showHistoryPanel && (
          <div className="rounded-[12px] border border-[#DCE3EE] bg-[#F5F7FA] p-3.5 text-[12.5px] text-[#343B48]">
            <p className="font-semibold text-[#1A1F2C]">
              {t.askVyapar.previousChats}
            </p>
            {previousConversations.length === 0 ? (
              <p className="mt-1 text-[#5B6472]">
                {ext.notices.noPreviousConversations}
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {previousConversations.map((entry) => (
                  <li key={entry.contextId}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectConversation(entry.contextId);
                        setShowHistoryPanel(false);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-[10px] border border-[#E2E6EE] bg-white px-3 py-2 text-left transition-colors hover:border-[#1349C5]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1A1F2C]">
                          {entry.screenLabel}
                        </p>
                        <p className="truncate text-[11.5px] text-[#5B6472]">
                          {entry.lastUserPrompt}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11.5px] font-medium text-[#1349C5]">
                        {t.common.continue}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Greeting block */}
        <div className="flex items-start gap-3.5">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEF2FE] text-[#1349C5]"
            aria-hidden="true"
          >
            <Sparkles className="h-6 w-6" strokeWidth={1.85} />
          </span>
          <div>
            <p className="text-[22px] font-bold leading-tight tracking-[-0.02em] text-[#1A1F2C]">
              {t.askVyapar.fabLabel}
            </p>
            <p className="mt-0.5 text-[15px] font-semibold text-[#1A1F2C]">
              {BIZVIEW_BASELINE.merchantName}
            </p>
            <p className="mt-0.5 text-[13px] font-medium text-[#1349C5]">
              {t.askVyapar.disclaimer}
            </p>
          </div>
        </div>

        {/* Location selector pill */}
        <div>
          <button
            type="button"
            onClick={() => onActionNotice(t.placeholders.noLiveActions)}
            className="inline-flex h-9 max-w-full items-center gap-2 rounded-full border border-[#D4DAE4] bg-white px-3.5 text-[13px] font-medium text-[#1A1F2C] transition-colors duration-150 hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <MapPin className="h-4 w-4 shrink-0 text-[#343B48]" strokeWidth={1.9} />
            <span className="truncate">
              {BIZVIEW_BASELINE.merchantName} ({t.header.locationsLabel})
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-[#5B6472]" strokeWidth={2} />
          </button>
        </div>

        {/* Composer bar */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <div className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-[#D4DAE4] bg-[#F5F7FA] px-4 focus-within:border-[#1349C5] focus-within:bg-white">
            <Search className="h-[19px] w-[19px] shrink-0 text-[#5B6472]" strokeWidth={1.9} />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isViewingPrevious
                  ? formatTemplate(t.askVyapar.continuingFrom, {
                      from: viewingLabel,
                    })
                  : t.askVyapar.inputPlaceholder
              }
              aria-label={t.askVyapar.inputPlaceholder}
              className="min-w-0 w-full bg-transparent text-[16px] leading-[1.3] text-[#1A1F2C] placeholder:text-[14px] placeholder:text-[#7B8494] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            aria-label={t.askVyapar.sendAria}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0B4CE0] text-white shadow-[0_2px_8px_rgba(11,76,224,0.28)] transition-colors duration-150 hover:bg-[#093DB8] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2"
          >
            <Send className="h-[19px] w-[19px]" strokeWidth={2} />
          </button>
        </form>

        {/* Try asking chips */}
        <div>
          <div className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1A1F2C]">
            <MessageCircleQuestion className="h-4 w-4 text-[#343B48]" strokeWidth={2} />
            <span>{t.askVyapar.suggestedHeading}</span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {tryAskingChips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendQuery(chip)}
                className="rounded-full border border-[#C9D6EC] bg-white px-3.5 py-1.5 text-left text-[12.5px] font-medium text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] active:bg-[#E1EAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation View box */}
        <section
          aria-label={ext.notices.conversationHeading}
          className="rounded-[14px] border border-[#DCE3EE] bg-white p-4"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[13.5px] font-semibold text-[#1349C5]">
                {ext.notices.conversationHeading}
              </h2>
              <span className="rounded-[5px] border border-[#D4DAE4] px-1.5 py-0.5 text-[11px] font-medium text-[#343B48]">
                {viewingLabel}
              </span>
            </div>
          </div>

          {isViewingPrevious && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#D4E0F5] bg-[#F3F7FE] px-3 py-2 text-[12px] text-[#343B48]">
              <span>
                {formatTemplate(t.askVyapar.continuingFrom, { from: viewingLabel })}
                {' · '}
                {formatTemplate(t.askVyapar.currentScreen, { screen: context.screenLabel })}
              </span>
              <button
                type="button"
                onClick={() => onSelectConversation(null)}
                className="font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
              >
                {formatTemplate(t.askVyapar.backToScreen, { screen: context.screenLabel })}
              </button>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="space-y-3 rounded-[12px] bg-[#F5F7FA] p-4">
              <p className="text-[13px] leading-relaxed text-[#5B6472]">
                {context.greeting}
              </p>
              <button
                type="button"
                onClick={() => onSendQuery(context.suggestedPrompts[0])}
                className="inline-flex h-9 items-center justify-center rounded-full bg-[#082468] px-4 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#0A2C7C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                {context.suggestedPrompts[0]}
              </button>
            </div>
          ) : (
            <AskVyaparConversation messages={messages} onAction={onAction} />
          )}
        </section>

        {/* Exact 3-card Activity Feed (Dataset 1 only) */}
        <AskVyaparActivityFeed />
      </div>
    </div>
  );
}
