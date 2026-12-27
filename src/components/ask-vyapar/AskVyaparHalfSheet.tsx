import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  History,
  Maximize2,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import type {
  ActiveScreenContextId,
  AskVyaparActionId,
  AskVyaparMessage,
  ScreenAssistantContext,
} from '../../types/askVyapar';
import { getLocalizedScreenLabel } from '../../utils/askVyaparEngine';
import { AskVyaparConversation } from './AskVyaparConversation';
import {
  ContextualResolverPanel,
  type ResolverCaseId,
} from './ContextualResolverPanel';

export interface PreviousConversationSummary {
  contextId: ActiveScreenContextId;
  screenLabel: string;
  messageCount: number;
  lastUserPrompt: string;
}

interface AskVyaparHalfSheetProps {
  context: ScreenAssistantContext;
  viewingContextId: ActiveScreenContextId;
  messages: AskVyaparMessage[];
  previousConversations: PreviousConversationSummary[];
  onSelectConversation: (contextId: ActiveScreenContextId | null) => void;
  onSendQuery: (query: string) => void;
  onAction: (actionId: AskVyaparActionId) => void;
  onExpand: () => void;
  onClose: () => void;
  tourCompact?: boolean;
  previewMessages?: AskVyaparMessage[];
  resolverCaseId?: ResolverCaseId | null;
  resolverDraftConfirmed?: boolean;
  onPrepareSupportRequest?: (caseId: ResolverCaseId) => void;
  tourSuggestedPrompts?: readonly string[];
  tourTakeawayLine?: string;
}

/**
 * Approved Ask Vyapar Contextual Half-Sheet.
 * Defaults to the active screen's own conversation and keeps previous conversations
 * separate behind a compact, deliberate switcher.
 */
export function AskVyaparHalfSheet({
  context,
  viewingContextId,
  messages,
  previousConversations,
  onSelectConversation,
  onSendQuery,
  onAction,
  onExpand,
  onClose,
  tourCompact = false,
  previewMessages,
  resolverCaseId = null,
  resolverDraftConfirmed = false,
  onPrepareSupportRequest,
  tourSuggestedPrompts,
  tourTakeawayLine,
}: AskVyaparHalfSheetProps) {
  const { language, t } = useLanguage();
  const [input, setInput] = useState('');
  const [showPreviousList, setShowPreviousList] = useState(false);
  const [keyboardViewport, setKeyboardViewport] = useState<{
    top: number;
    height: number;
  } | null>(null);
  const bodyEndRef = useRef<HTMLDivElement | null>(null);

  const isPreviewMode = Boolean(previewMessages && previewMessages.length > 0);
  const displayedMessages = isPreviewMode ? previewMessages! : messages;
  const isViewingPrevious = !isPreviewMode && viewingContextId !== context.screenId;
  const viewingLabel = getLocalizedScreenLabel(viewingContextId, language);

  useEffect(() => {
    if (displayedMessages.length > 0) {
      bodyEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [displayedMessages.length, viewingContextId]);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const syncViewport = () => {
      const keyboardOpen = vv.height < window.innerHeight - 80;
      if (keyboardOpen) {
        setKeyboardViewport({
          top: Math.max(0, Math.round(vv.offsetTop)),
          height: Math.round(vv.height),
        });
      } else {
        setKeyboardViewport(null);
      }
    };

    syncViewport();
    vv.addEventListener('resize', syncViewport);
    vv.addEventListener('scroll', syncViewport);

    return () => {
      vv.removeEventListener('resize', syncViewport);
      vv.removeEventListener('scroll', syncViewport);
    };
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendQuery(trimmed);
    setInput('');
  };

  const overlayViewportStyle: React.CSSProperties | undefined = keyboardViewport
    ? {
        top: `${keyboardViewport.top}px`,
        height: `${keyboardViewport.height}px`,
        bottom: 'auto',
      }
    : undefined;

  const sheetMaxHeightStyle: React.CSSProperties | undefined = keyboardViewport
    ? {
        maxHeight: `${Math.max(220, keyboardViewport.height - 16)}px`,
      }
    : undefined;

  return (
    <div
      style={overlayViewportStyle}
      className="fixed inset-0 z-50 flex flex-col justify-end overflow-x-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.askVyapar.fabLabel}
    >
      {/* Dimmed backdrop */}
      <button
        type="button"
        aria-label={t.askVyapar.closeAria}
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      {/* Rounded bottom half-sheet */}
      <div
        style={sheetMaxHeightStyle}
        className={`relative z-10 mx-auto flex w-full max-w-[430px] flex-col overflow-x-hidden rounded-t-[24px] bg-white shadow-[0_-8px_32px_rgba(16,24,40,0.22)] ${
          tourCompact
            ? resolverCaseId
              ? 'max-h-[58dvh]'
              : 'max-h-[54dvh]'
            : 'max-h-[82dvh]'
        }`}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        {/* Sheet Header */}
        <div
          data-tour="ask-half-sheet-header"
          className="flex items-start justify-between gap-3 px-4 pb-3 pt-1.5 md:px-6"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
              style={{
                background: 'linear-gradient(135deg, #1D5EF0 0%, #6338E8 100%)',
              }}
              aria-hidden="true"
            >
              <Sparkles className="h-[19px] w-[19px]" strokeWidth={1.9} />
            </span>

            <div className="min-w-0">
              <h2 className="text-[16px] font-bold leading-tight text-[#1A1F2C]">
                {t.askVyapar.fabLabel}
              </h2>
              <div className="mt-1 inline-flex max-w-full items-center rounded-[6px] border border-[#C9D6EC] bg-white px-2 py-0.5 text-[11.5px] font-medium text-[#1349C5]">
                <span className="truncate">
                  {formatTemplate(t.askVyapar.contextPrefix, {
                    screen: context.screenLabel,
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              data-tour="ask-expand-btn"
              onClick={onExpand}
              aria-label={t.askVyapar.expandAria}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#343B48] transition-colors duration-150 hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <Maximize2 className="h-[18px] w-[18px]" strokeWidth={2} />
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

        {/* Scrollable Sheet Body */}
        <div className="min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 pb-3 md:px-6">
          {isViewingPrevious && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#D4E0F5] bg-[#F3F7FE] px-3 py-2 text-[12px] text-[#343B48]">
              <span>
                {formatTemplate(t.askVyapar.continuingFrom, { from: viewingLabel })}
                {' · '}
                {formatTemplate(t.askVyapar.currentScreen, {
                  screen: context.screenLabel,
                })}
              </span>
              <button
                type="button"
                onClick={() => onSelectConversation(null)}
                className="font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
              >
                {formatTemplate(t.askVyapar.backToScreen, {
                  screen: context.screenLabel,
                })}
              </button>
            </div>
          )}

          {!isViewingPrevious &&
            !isPreviewMode &&
            resolverCaseId &&
            onPrepareSupportRequest && (
              <ContextualResolverPanel
                caseId={resolverCaseId}
                hasExplainedInChat={displayedMessages.length > 0}
                draftConfirmed={resolverDraftConfirmed}
                onAskInChat={onSendQuery}
                onPrepareSupportRequest={onPrepareSupportRequest}
                onReturnToScreen={onClose}
              />
            )}

          {!isViewingPrevious && !resolverCaseId && (
            <div className="rounded-[14px] bg-[#F2F4F8] px-4 py-3 text-[13.5px] leading-relaxed text-[#1A1F2C] tabular-nums">
              {context.greeting}
            </div>
          )}

          {displayedMessages.length > 0 && (
            <AskVyaparConversation
              messages={displayedMessages}
              compact
              onAction={onAction}
            />
          )}

          {tourTakeawayLine && displayedMessages.length > 0 && !isViewingPrevious && (
            <p className="rounded-[10px] border border-[#D4E0F5] bg-[#F3F7FE] px-3 py-2 text-[12px] font-medium leading-[1.4] text-[#082468]">
              {tourTakeawayLine}
            </p>
          )}

          {!isViewingPrevious && (
            <div>
              <p className="text-[12.5px] font-medium text-[#343B48]">
                {t.askVyapar.suggestedHeading}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(tourSuggestedPrompts && tourSuggestedPrompts.length > 0
                  ? tourSuggestedPrompts
                  : context.suggestedPrompts
                ).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendQuery(prompt)}
                    className="rounded-full border border-[#C9D6EC] bg-white px-3.5 py-1.5 text-left text-[12.5px] font-medium text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] active:bg-[#E1EAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {previousConversations.length > 0 && (
            <div className="border-t border-[#EDF0F5] pt-2.5">
              <button
                type="button"
                onClick={() => setShowPreviousList((prev) => !prev)}
                aria-expanded={showPreviousList}
                className="inline-flex items-center gap-1.5 rounded-sm text-[12px] font-medium text-[#5B6472] transition-colors hover:text-[#1349C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <History className="h-3.5 w-3.5" strokeWidth={1.9} />
                <span>
                  {t.askVyapar.previousChats} ({previousConversations.length})
                </span>
                {showPreviousList ? (
                  <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
                )}
              </button>

              {showPreviousList && (
                <ul className="mt-2 space-y-1.5">
                  {previousConversations.map((entry) => {
                    const isSelected = viewingContextId === entry.contextId;
                    return (
                      <li key={entry.contextId}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectConversation(entry.contextId);
                            setShowPreviousList(false);
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? 'border-[#1349C5] bg-[#F3F7FE]'
                              : 'border-[#E6EAF2] bg-[#F8F9FC] hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[12px] font-semibold text-[#1A1F2C]">
                              {entry.screenLabel}
                            </p>
                            <p className="truncate text-[11.5px] text-[#5B6472]">
                              {entry.lastUserPrompt}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-medium text-[#1349C5]">
                            {t.common.continue}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          <div ref={bodyEndRef} />
        </div>

        {/* Composer Bar */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#EDF0F5] bg-white px-4 py-3 pb-safe md:px-6"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#DCE3EE] bg-[#F5F7FA] px-3.5 focus-within:border-[#1349C5] focus-within:bg-white">
              <Search className="h-[18px] w-[18px] shrink-0 text-[#5B6472]" strokeWidth={1.9} />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isViewingPrevious
                    ? formatTemplate(t.askVyapar.continuingFrom, {
                        from: viewingLabel,
                      })
                    : context.inputPlaceholder
                }
                aria-label={t.askVyapar.inputPlaceholder}
                className="min-w-0 w-full bg-transparent text-[16px] leading-[1.3] text-[#1A1F2C] placeholder:text-[14px] placeholder:text-[#7B8494] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              aria-label={t.askVyapar.sendAria}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B4CE0] text-white shadow-[0_2px_8px_rgba(11,76,224,0.28)] transition-colors duration-150 hover:bg-[#093DB8] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4CE0]/50 focus-visible:ring-offset-2"
            >
              <Send className="h-[18px] w-[18px]" strokeWidth={2} />
            </button>
          </div>
          <p className="mt-1.5 text-center text-[10.5px] text-[#7B8494]">
            {t.askVyapar.disclaimer}
          </p>
        </form>
      </div>
    </div>
  );
}
