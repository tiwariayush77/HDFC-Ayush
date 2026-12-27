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
import {
  CLOSING_LANGUAGES,
  CLOSING_PERSONAS,
  CLOSING_SCHEDULE_PRESETS,
  formatTime12Hour,
  type ClosingLanguage,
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

const SHEET_COPY: Record<
  ClosingLanguage,
  {
    summaryTab: string;
    scheduleTab: string;
    languageLabel: string;
    timeLabel: string;
    presetsLabel: string;
    pendingOnlyLabel: string;
    staffToggleLabel: string;
    saveButton: string;
  }
> = {
  en: {
    summaryTab: 'Closing summary',
    scheduleTab: 'Schedule & language',
    languageLabel: 'Closing language',
    timeLabel: 'Daily closing time',
    presetsLabel: 'Quick presets',
    pendingOnlyLabel: 'Only remind when a payment or settlement is pending',
    staffToggleLabel: 'Include staff-wise breakdown in daily closing',
    saveButton: 'Save schedule',
  },
  hi: {
    summaryTab: 'Closing summary',
    scheduleTab: 'Schedule & language',
    languageLabel: 'Bhasha chunein',
    timeLabel: 'Closing ka samay',
    presetsLabel: 'Preset options',
    pendingOnlyLabel: 'Sirf pending payment ya settlement par yaad dilayein',
    staffToggleLabel: 'Closing summary mein staff-wise breakdown dikhayein',
    saveButton: 'Schedule save karein',
  },
  ta: {
    summaryTab: 'முடிவு சுருக்கம்',
    scheduleTab: 'நேரம் மற்றும் மொழி',
    languageLabel: 'மொழியைத் தேர்ந்தெடுக்கவும்',
    timeLabel: 'தினசரி முடிவு நேரம்',
    presetsLabel: 'விரைவு விருப்பங்கள்',
    pendingOnlyLabel: 'நிலுவையில் உள்ள கட்டணம் இருந்தால் மட்டும் நினைவூட்டவும்',
    staffToggleLabel: 'பணியாளர் வாரியான விவரங்களைச் சேர்க்கவும்',
    saveButton: 'நேரத்தைச் சேமிக்கவும்',
  },
};

/**
 * Embedded bottom sheet for Daily Closing Summary and Vernacular Schedule.
 * Reuses existing HDFC SmartHub bottom-sheet chrome; zero real WhatsApp delivery claims.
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
  const [activeTab, setActiveTab] = useState<ClosingSheetTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const persona = CLOSING_PERSONAS[personaId];
  const copy = SHEET_COPY[schedule.language];
  const isMultiStaff = persona.id === 'multi_staff_hardware';

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Daily closing summary and schedule"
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
              Daily Closing · {persona.shortLabel}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5B6472]">
              Separate from 22 Dec daily sales total
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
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
              {copy.summaryTab}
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
              {copy.scheduleTab}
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
                  Today&apos;s total collections · {persona.businessName}
                </p>
                <p className="mt-1 text-[28px] font-bold leading-none tabular-nums">
                  {persona.totalCollectedFormatted}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/15 pt-3 text-[13px] tabular-nums">
                  <span>
                    <span className="text-[#CFD9F0]">UPI: </span>
                    <strong>{persona.upiFormatted}</strong>
                  </span>
                  <span>
                    <span className="text-[#CFD9F0]">Card: </span>
                    <strong>{persona.cardFormatted}</strong>
                  </span>
                </div>
              </div>

              {/* Localized message preview */}
              <div className="rounded-[12px] border border-[#DCE5F5] bg-[#F4F7FD] p-3.5">
                <p className="text-[11.5px] font-semibold text-[#1349C5]">
                  Closing summary preview ({schedule.language.toUpperCase()})
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#1A1F2C]">
                  {persona.closingMessage[schedule.language]}
                </p>
                <button
                  type="button"
                  onClick={onOpenWhatsAppPreview}
                  className="mt-2 text-[12px] font-semibold text-[#0B6B4F] underline underline-offset-2 hover:opacity-80"
                >
                  Preview WhatsApp alert
                </button>
              </div>

              {/* Pending payment / settlement concern — clearly distinct from collections & payables */}
              <div className="rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] p-3.5 text-[12.5px]">
                <p className="font-semibold text-[#1A1F2C]">
                  Pending concern
                </p>
                <p className="mt-0.5 text-[#5B6472]">
                  {persona.pendingAlert[schedule.language]}
                </p>
              </div>

              {/* Stage 7.2C Connected Business Context — separate from collections & ₹6,450 reminder */}
              {confirmedContext ? (
                <div className="rounded-[12px] border border-[#BCE0D2] bg-[#F2FAF6] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-semibold text-[#0B6B4F]">
                        Supplier payable · {confirmedContext.sourceLabel}
                      </p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[#1A1F2C]">
                        {confirmedContext.supplierName}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#343B48]">
                        Due: {confirmedContext.dueDate} · Status: {confirmedContext.connectionStatus}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#5B6472]">
                        Tracked separately — not paid and not subtracted from today&apos;s collections.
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
                      Manage connected context
                    </button>
                  )}
                </div>
              ) : (
                onOpenConnectedContext && (
                  <div className="flex items-center justify-between gap-3 rounded-[12px] border border-dashed border-[#C9D6EC] bg-white px-3.5 py-3 text-[12.5px]">
                    <span className="text-[#5B6472]">
                      No connected supplier payable yet.
                    </span>
                    <button
                      type="button"
                      onClick={onOpenConnectedContext}
                      className="shrink-0 font-semibold text-[#1349C5] underline underline-offset-2 hover:opacity-80"
                    >
                      Add supplier info
                    </button>
                  </div>
                )
              )}

              {/* Solo-owner optional existing Stage 7.2B reminder (never overwritten by Stage 7.2C) */}
              {!isMultiStaff && persona.supplierReminder && (
                <div className="rounded-[12px] border border-[#E2D2B6] bg-[#FFFBF2] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-semibold text-[#8A4A06]">
                        {persona.supplierReminder.label}
                      </p>
                      <p className="mt-0.5 text-[13px] font-medium text-[#1A1F2C]">
                        {persona.supplierReminder.vendor}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                        {persona.supplierReminder.note}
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
                        Staff-wise closing review (4 counters)
                      </h3>
                      <span className="text-[11.5px] text-[#5B6472]">
                        Tap to toggle review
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
                                UPI {entry.upiFormatted} | Card {entry.cardFormatted}{' '}
                                · {entry.transactionCount} txns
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
                                    <span>Needs check</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2} />
                                    <span>Reviewed</span>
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
                  Staff-wise breakdown is hidden in your current schedule preferences.
                  Enable it in the Schedule &amp; language tab anytime.
                </p>
              )}
            </>
          ) : (
            <div className="space-y-4">
              {/* Language selection */}
              <div>
                <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                  {copy.languageLabel}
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
                          {lang.label}
                        </span>
                        <span className="block text-[10.5px] opacity-80">
                          {lang.nativeLabel}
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
                  <span>{copy.timeLabel}</span>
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
                <p className="text-[12.5px] font-semibold text-[#1A1F2C]">
                  {copy.presetsLabel}
                </p>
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
                  <span>{copy.pendingOnlyLabel}</span>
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
                    <span>{copy.staffToggleLabel}</span>
                  </label>
                )}
              </div>

              {/* Honest delivery disclosure */}
              <div className="flex items-start gap-2 rounded-[10px] border border-[#E2E6EE] bg-[#F5F7FA] p-3 text-[12px] leading-relaxed text-[#5B6472]">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
                <p>
                  Saved for this session only. WhatsApp delivery is not connected yet.
                </p>
              </div>

              {schedule.savedLabel && (
                <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#0B6B4F]">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                  <span>
                    Saved for {formatTime12Hour(schedule.timeValue)} (
                    {schedule.language.toUpperCase()}). WhatsApp delivery is not connected yet.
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
              {copy.saveButton}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[14px] font-semibold text-[#1A1F2C] transition-colors hover:bg-[#F5F7FA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              Close
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
