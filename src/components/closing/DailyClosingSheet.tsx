import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import type { ConfirmedSupplierContext } from '../../data/connectedContext';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  CLOSING_LANGUAGES,
  CLOSING_PERSONAS,
  CLOSING_SCHEDULE_PRESETS,
  formatTime12Hour,
  type ClosingScheduleState,
  type MerchantPersonaId,
} from '../../data/dailyClosing';

export type ClosingSheetTab = 'summary' | 'schedule';

interface DailyClosingSheetProps {
  initialTab: ClosingSheetTab;
  personaId: MerchantPersonaId;
  schedule: ClosingScheduleState;
  reviewedStaffIds: Record<string, boolean>;
  tourCompact?: boolean;
  onToggleStaffReviewed: (staffId: string) => void;
  onUpdateSchedule: (next: ClosingScheduleState) => void;
  onSaveSchedule: () => void;
  onOpenWhatsAppPreview: () => void;
  confirmedContext?: ConfirmedSupplierContext | null;
  onOpenConnectedContext?: () => void;
  onClose: () => void;
}

/**
 * Embedded bottom sheet for Daily Closing Summary and Vernacular Schedule.
 * Reuses existing HDFC SmartHub bottom-sheet chrome; zero real WhatsApp delivery claims.
 * Global UI language (useLanguage) is independent from outgoing closing message language (schedule.language).
 */
export function DailyClosingSheet({
  initialTab,
  personaId,
  schedule,
  reviewedStaffIds,
  tourCompact = false,
  onToggleStaffReviewed,
  onUpdateSchedule,
  onSaveSchedule,
  onOpenWhatsAppPreview,
  confirmedContext = null,
  onOpenConnectedContext,
  onClose,
}: DailyClosingSheetProps) {
  const { t, ext } = useLanguage();
  const [activeTab, setActiveTab] = useState<ClosingSheetTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const persona = CLOSING_PERSONAS[personaId];
  const s = ext.closingExt.sheet;
  const localizedPersona = ext.closingExt.personas[personaId];
  const isMultiStaff = persona.id === 'multi_staff_hardware';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={s.title}
    >
      <button
        type="button"
        aria-label="Close daily closing sheet"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      <div
        data-tour="daily-closing-sheet"
        className={`relative z-10 mx-auto flex w-full max-w-[430px] flex-col rounded-t-[24px] bg-white shadow-[0_-8px_32px_rgba(16,24,40,0.22)] ${
          tourCompact ? 'max-h-[58vh]' : 'max-h-[84vh]'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-1 md:px-6">
          <div className="min-w-0">
            <h2 className="text-[16.5px] font-bold text-[#1A1F2C]">
              {s.title} · {localizedPersona.shortLabel}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5B6472]">
              {s.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={s.closeAria}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="px-4 pb-3 md:px-6">
          <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-[#E2E6EE] bg-[#F5F7FA] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('summary')}
              className={`rounded-[8px] py-2 text-[12.5px] font-semibold transition-colors ${
                activeTab === 'summary'
                  ? 'bg-white text-[#1349C5] shadow-sm'
                  : 'text-[#5B6472] hover:text-[#1A1F2C]'
              }`}
            >
              {s.summaryTab}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className={`rounded-[8px] py-2 text-[12.5px] font-semibold transition-colors ${
                activeTab === 'schedule'
                  ? 'bg-white text-[#1349C5] shadow-sm'
                  : 'text-[#5B6472] hover:text-[#1A1F2C]'
              }`}
            >
              {s.scheduleTab}
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-5 md:px-6">
          {activeTab === 'summary' ? (
            <>
              {/* Hero collection summary */}
              <div className="rounded-[14px] bg-[#082468] p-4 text-white">
                <p className="text-[12px] text-[#CFD9F0]">
                  {s.totalCollected} · {persona.businessName}
                </p>
                <p className="mt-1 text-[28px] font-bold leading-none tabular-nums">
                  {persona.totalCollectedFormatted}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/15 pt-3 text-[13px] tabular-nums">
                  <span>
                    <span className="text-[#CFD9F0]">{s.upiCollections}: </span>
                    <strong>{persona.upiFormatted}</strong>
                  </span>
                  <span>
                    <span className="text-[#CFD9F0]">{s.cardCollections}: </span>
                    <strong>{persona.cardFormatted}</strong>
                  </span>
                </div>
              </div>

              {/* Localized message preview (uses outgoing schedule.language, independent from app UI language) */}
              <div className="rounded-[12px] border border-[#DCE5F5] bg-[#F4F7FD] p-3.5">
                <p className="text-[11.5px] font-semibold text-[#1349C5]">
                  {s.previewTab} ({ext.closingExt.languages[schedule.language]})
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#1A1F2C]">
                  {persona.closingMessage[schedule.language]}
                </p>
                <button
                  type="button"
                  onClick={onOpenWhatsAppPreview}
                  className="mt-2 text-[12px] font-semibold text-[#0B6B4F] underline underline-offset-2 hover:opacity-80"
                >
                  {t.closing.previewAlertCta}
                </button>
              </div>

              {/* Pending payment / settlement concern */}
              <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] p-3.5 text-[12.5px]">
                <p className="font-semibold text-[#1A1F2C]">
                  {t.closing.counterCheckPending}
                </p>
                <p className="mt-0.5 text-[#5B6472]">
                  {persona.pendingAlert[schedule.language]}
                </p>
              </div>

              {/* Connected Business Context — separate from collections & ₹6,450 reminder */}
              {confirmedContext ? (
                <div className="rounded-[12px] border border-[#BCE0D2] bg-[#F2FAF6] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold text-[#0B6B4F]">
                        {t.closing.connectedContext} · {confirmedContext.sourceLabel}
                      </p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[#1A1F2C]">
                        {confirmedContext.supplierName}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#343B48]">
                        {ext.connectedContext.dueDateLabel}: {confirmedContext.dueDate}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#5B6472]">
                        {s.separateNote}
                      </p>
                    </div>
                    <span className="shrink-0 text-[15px] font-bold text-[#1A1F2C] tabular-nums">
                      {confirmedContext.amountFormatted}
                    </span>
                  </div>
                  {onOpenConnectedContext && (
                    <button
                      type="button"
                      onClick={onOpenConnectedContext}
                      className="mt-2 text-[12px] font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                    >
                      {s.manageConnectedContextCta}
                    </button>
                  )}
                </div>
              ) : (
                onOpenConnectedContext && (
                  <div className="flex items-center justify-between gap-3 rounded-[12px] border border-dashed border-[#C9D6EC] bg-white px-3.5 py-3 text-[12.5px]">
                    <span className="text-[#5B6472]">
                      {t.closing.connectedContext}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenConnectedContext}
                      className="shrink-0 font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                    >
                      {s.addConnectedContextCta}
                    </button>
                  </div>
                )
              )}

              {/* Solo-owner optional existing reminder */}
              {!isMultiStaff && persona.supplierReminder && (
                <div className="rounded-[12px] border border-[#E2D2B6] bg-[#FFFBF2] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-semibold text-[#8A4A06]">
                        {s.supplierReminderTitle}
                      </p>
                      <p className="mt-0.5 text-[13px] font-medium text-[#1A1F2C]">
                        {ext.closingExt.personas.solo_pharmacy.supplierVendor}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                        {ext.closingExt.personas.solo_pharmacy.supplierNote}
                      </p>
                    </div>
                    <span className="shrink-0 text-[15px] font-bold text-[#1A1F2C] tabular-nums">
                      {persona.supplierReminder.amountFormatted}
                    </span>
                  </div>
                </div>
              )}

              {/* Multi-staff progressive complexity: staff-wise review */}
              {isMultiStaff &&
                persona.staffEntries &&
                schedule.includeStaffBreakdown && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[13.5px] font-semibold text-[#1A1F2C]">
                        {s.counterChecklistTitle}
                      </h3>
                      <span className="text-[11.5px] text-[#5B6472]">
                        {s.markReviewed}
                      </span>
                    </div>

                    <ul className="space-y-2">
                      {persona.staffEntries.map((entry) => {
                        const needsCheck =
                          entry.initialNeedsCheck && !reviewedStaffIds[entry.id];
                        return (
                          <li
                            key={entry.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] p-3"
                          >
                            <div className="min-w-0">
                              <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                                {entry.name}{' '}
                                <span className="font-normal text-[#5B6472]">
                                  · {entry.counterLabel}
                                </span>
                              </p>
                              <p className="mt-0.5 text-[12px] text-[#5B6472] tabular-nums">
                                {t.closing.upiLabel} {entry.upiFormatted} | {t.closing.cardLabel}{' '}
                                {entry.cardFormatted} · {entry.transactionCount}{' '}
                                {s.transactionsSuffix}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <span className="text-[14px] font-bold text-[#1A1F2C] tabular-nums">
                                {entry.totalFormatted}
                              </span>
                              <button
                                type="button"
                                onClick={() => onToggleStaffReviewed(entry.id)}
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors ${
                                  needsCheck
                                    ? 'border-[#E2D2B6] bg-[#FFFBF2] text-[#B45309] hover:bg-[#FFF3DC]'
                                    : 'border-[#BCE0D2] bg-[#F2FAF6] text-[#0B6B4F] hover:bg-[#E5F5ED]'
                                }`}
                              >
                                {needsCheck ? (
                                  <>
                                    <AlertCircle className="h-3.5 w-3.5" strokeWidth={2} />
                                    <span>{s.counterPending}</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                                    <span>{s.reviewed}</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

              {isMultiStaff && !schedule.includeStaffBreakdown && (
                <p className="rounded-[10px] border border-[#E6EAF2] bg-[#F8F9FC] p-3 text-[12px] text-[#5B6472]">
                  {s.staffBreakdownSub}
                </p>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {/* Outgoing message language selector (all 9 languages, separate from app UI language) */}
              <div>
                <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                  {s.chooseLanguageLabel}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                  {s.chooseLanguageHint}
                </p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {CLOSING_LANGUAGES.map((lang) => {
                    const selected = schedule.language === lang.id;
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() =>
                          onUpdateSchedule({
                            ...schedule,
                            language: lang.id,
                            savedLabel: null,
                          })
                        }
                        className={`rounded-[10px] border px-2 py-2.5 text-center transition-colors ${
                          selected
                            ? 'border-[#1349C5] bg-[#EEF3FC] text-[#1349C5]'
                            : 'border-[#DCE3EE] bg-white text-[#343B48] hover:bg-[#F5F7FA]'
                        }`}
                      >
                        <span className="block text-[13px] font-semibold">
                          {lang.nativeLabel}
                        </span>
                        <span className="block text-[10px] opacity-75">
                          {lang.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Daily closing time */}
              <div>
                <label
                  htmlFor="closing-time-input"
                  className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A1F2C]"
                >
                  <CalendarClock className="h-4 w-4 text-[#1349C5]" strokeWidth={2} />
                  <span>{s.closingTimeLabel}</span>
                </label>
                <input
                  id="closing-time-input"
                  type="time"
                  value={schedule.timeValue}
                  onChange={(e) =>
                    onUpdateSchedule({
                      ...schedule,
                      timeValue: e.target.value,
                      savedLabel: null,
                    })
                  }
                  className="mt-2 h-11 w-full rounded-[10px] border border-[#DCE3EE] bg-[#F5F7FA] px-3.5 text-[14px] font-medium text-[#1A1F2C] focus:border-[#1349C5] focus:bg-white focus:outline-none tabular-nums"
                />
              </div>

              {/* Preset schedules */}
              <div>
                <div className="mt-2 space-y-2">
                  {CLOSING_SCHEDULE_PRESETS.map((preset) => {
                    const active = schedule.timeValue === preset.timeValue;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          onUpdateSchedule({
                            ...schedule,
                            timeValue: preset.timeValue,
                            savedLabel: null,
                          })
                        }
                        className={`flex w-full items-center justify-between gap-3 rounded-[10px] border px-3.5 py-2.5 text-left text-[13px] transition-colors ${
                          active
                            ? 'border-[#1349C5] bg-[#EEF3FC] font-semibold text-[#1349C5]'
                            : 'border-[#E2E6EE] bg-white text-[#343B48] hover:bg-[#F8F9FC]'
                        }`}
                      >
                        <span>{preset.label[schedule.language]}</span>
                        {active && <Check className="h-4 w-4 shrink-0" strokeWidth={2.2} />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-2.5 border-t border-[#EDF0F5] pt-3">
                <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-[#343B48]">
                  <input
                    type="checkbox"
                    checked={schedule.pendingOnly}
                    onChange={(e) =>
                      onUpdateSchedule({
                        ...schedule,
                        pendingOnly: e.target.checked,
                        savedLabel: null,
                      })
                    }
                    className="mt-0.5 h-4 w-4 rounded border-[#B5C0D2] text-[#1349C5] focus:ring-[#1349C5]"
                  />
                  <span>
                    <span className="block font-medium text-[#1A1F2C]">
                      {s.pendingOnlyLabel}
                    </span>
                    <span className="block text-[11.5px] text-[#5B6472]">
                      {s.pendingOnlySub}
                    </span>
                  </span>
                </label>

                {isMultiStaff && (
                  <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-[#343B48]">
                    <input
                      type="checkbox"
                      checked={schedule.includeStaffBreakdown}
                      onChange={(e) =>
                        onUpdateSchedule({
                          ...schedule,
                          includeStaffBreakdown: e.target.checked,
                          savedLabel: null,
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-[#B5C0D2] text-[#1349C5] focus:ring-[#1349C5]"
                    />
                    <span>
                      <span className="block font-medium text-[#1A1F2C]">
                        {s.staffBreakdownLabel}
                      </span>
                      <span className="block text-[11.5px] text-[#5B6472]">
                        {s.staffBreakdownSub}
                      </span>
                    </span>
                  </label>
                )}
              </div>

              {/* Honest delivery disclosure */}
              <div className="flex items-start gap-2 rounded-[10px] border border-[#E2E6EE] bg-[#F5F7FA] p-3 text-[12px] leading-relaxed text-[#5B6472]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
                <p>{s.whatsappNotConnected}</p>
              </div>

              {schedule.savedLabel && (
                <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0B6B4F]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                  <span>
                    {s.savedSchedulePrefix}: {formatTime12Hour(schedule.timeValue)} (
                    {ext.closingExt.languages[schedule.language]})
                  </span>
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sticky footer */}
        <footer className="border-t border-[#EDF0F5] bg-white px-4 py-3 pb-safe md:px-6">
          {activeTab === 'schedule' ? (
            <button
              type="button"
              onClick={onSaveSchedule}
              className="flex h-11 w-full items-center justify-center rounded-[10px] bg-[#082468] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B3087] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/50 focus-visible:ring-offset-1"
            >
              {s.saveScheduleCta}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[14px] font-semibold text-[#1A1F2C] transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              {s.doneCta}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
