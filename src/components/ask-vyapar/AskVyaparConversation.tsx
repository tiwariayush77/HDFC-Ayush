import { ArrowDownToLine, ExternalLink, ShieldCheck, ArrowRight } from 'lucide-react';
import type {
  AskVyaparActionId,
  AskVyaparMessage,
} from '../../types/askVyapar';

interface AskVyaparConversationProps {
  messages: AskVyaparMessage[];
  compact?: boolean;
  onAction: (actionId: AskVyaparActionId) => void;
}

export function AskVyaparConversation({
  messages,
  compact = false,
  onAction,
}: AskVyaparConversationProps) {
  if (messages.length === 0) {
    return null;
  }

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {messages.map((msg) => {
        if (msg.role === 'user') {
          return (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[88%] break-words rounded-[18px] rounded-tr-[6px] bg-[#082468] px-4 py-2 text-[13px] font-medium leading-snug text-white">
                {msg.text}
              </div>
            </div>
          );
        }

        const card = msg.recommendationCard;

        return (
          <div key={msg.id} className="flex justify-start">
            <div className="w-full space-y-2.5 rounded-[14px] bg-[#F2F4F8] p-3.5 text-[13px] leading-relaxed text-[#1A1F2C]">
              <div>
                {msg.datasetTag && (
                  <p className="mb-1.5 text-[11px] font-semibold text-[#1349C5]">
                    {msg.datasetTag}
                  </p>
                )}

                <p className="whitespace-pre-line tabular-nums">{msg.text}</p>

                {msg.bullets && msg.bullets.length > 0 && (
                  <ul className="mt-2.5 space-y-1 border-t border-[#E2E6EE] pt-2.5 text-[12.5px] text-[#343B48] tabular-nums">
                    {msg.bullets.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                )}

                {msg.externalLink && (
                  <a
                    href={msg.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                  >
                    <span>{msg.externalLink.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} />
                  </a>
                )}
              </div>

              {/* Single restrained contextual advice card (max 1 per message) */}
              {card && (
                <div className="rounded-[12px] border border-[#D4E0F5] bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#5B6472]">
                        {card.label}
                      </p>
                      <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                        {card.title}
                      </p>
                    </div>
                    {card.actionId === 'open_cyber_insurance' && (
                      <ShieldCheck
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]"
                        strokeWidth={1.9}
                      />
                    )}
                  </div>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#343B48]">
                    {card.whyRelevant}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                    {card.outcome}
                  </p>
                  <button
                    type="button"
                    onClick={() => onAction(card.actionId)}
                    className="mt-2.5 inline-flex h-8.5 items-center gap-1.5 rounded-[8px] bg-[#1349C5] px-3.5 text-[12px] font-semibold text-white transition-colors duration-150 hover:bg-[#0F3DAA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                  >
                    {card.actionId === 'download_transaction_report_csv' && (
                      <ArrowDownToLine className="h-3.5 w-3.5" strokeWidth={2.2} />
                    )}
                    <span>{card.ctaLabel}</span>
                    {card.actionId !== 'download_transaction_report_csv' && (
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                    )}
                  </button>
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {msg.actions.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => onAction(action.id)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-[8px] px-3.5 text-[12.5px] font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40 ${
                        action.variant === 'primary'
                          ? 'bg-[#0B4CE0] text-white hover:bg-[#093DB8]'
                          : 'border border-[#1349C5] bg-white text-[#1349C5] hover:bg-[#EEF3FC]'
                      }`}
                    >
                      {(action.id === 'download_settlement_report' ||
                        action.id === 'download_transaction_report_csv') && (
                        <ArrowDownToLine className="h-3.5 w-3.5" strokeWidth={2.2} />
                      )}
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
