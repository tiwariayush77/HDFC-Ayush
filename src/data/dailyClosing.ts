/**
 * Stage 7.2B — Illustrative Daily Merchant-Closing Demo Data.
 * Strictly separate from Dataset 1 (22 Dec BizView baseline ₹11,58,754.00),
 * Case A (UPI-CASE-A-001), and Case B (ST-241224-018).
 *
 * Outgoing closing message language is independent from global UI language
 * and now supports all 9 app languages with pure native scripts (zero Hinglish).
 */
import { LANGUAGE_OPTIONS, type LanguageCode } from '../i18n/types';
import { TRANSLATION_EXTENSIONS } from '../i18n';

export type MerchantPersonaId = 'solo_pharmacy' | 'multi_staff_hardware';
export type ClosingLanguage = LanguageCode;

export interface StaffClosingEntry {
  id: string;
  name: string;
  counterLabel: string;
  upiFormatted: string;
  cardFormatted: string;
  totalFormatted: string;
  transactionCount: number;
  initialNeedsCheck: boolean;
}

export interface SupplierReminder {
  label: string;
  vendor: string;
  amountFormatted: string;
  note: string;
}

export interface ClosingPersonaData {
  id: MerchantPersonaId;
  shortLabel: string;
  businessName: string;
  roleSummary: string;
  totalCollectedFormatted: string;
  upiFormatted: string;
  cardFormatted: string;
  pendingAlert: Record<ClosingLanguage, string>;
  closingMessage: Record<ClosingLanguage, string>;
  supplierReminder?: SupplierReminder;
  staffEntries?: readonly StaffClosingEntry[];
}

export interface ClosingSchedulePreset {
  id: string;
  timeValue: string;
  label: Record<ClosingLanguage, string>;
}

export interface ClosingScheduleState {
  language: ClosingLanguage;
  timeValue: string;
  pendingOnly: boolean;
  includeStaffBreakdown: boolean;
  savedLabel: string | null;
}

function buildLanguageRecord(
  selector: (code: LanguageCode) => string
): Record<ClosingLanguage, string> {
  return Object.fromEntries(
    LANGUAGE_OPTIONS.map((opt) => [opt.code, selector(opt.code)])
  ) as Record<ClosingLanguage, string>;
}

export const CLOSING_LANGUAGES: ReadonlyArray<{
  id: ClosingLanguage;
  label: string;
  nativeLabel: string;
}> = LANGUAGE_OPTIONS.map((opt) => ({
  id: opt.code,
  label: opt.englishName,
  nativeLabel: opt.nativeLabel,
}));

export const CLOSING_SCHEDULE_PRESETS: readonly ClosingSchedulePreset[] = [
  {
    id: '8pm',
    timeValue: '20:00',
    label: buildLanguageRecord(
      (code) => TRANSLATION_EXTENSIONS[code].closingExt.schedulePresets.p8pm
    ),
  },
  {
    id: '9pm',
    timeValue: '21:00',
    label: buildLanguageRecord(
      (code) => TRANSLATION_EXTENSIONS[code].closingExt.schedulePresets.p9pm
    ),
  },
  {
    id: '10pm',
    timeValue: '22:00',
    label: buildLanguageRecord(
      (code) => TRANSLATION_EXTENSIONS[code].closingExt.schedulePresets.p10pm
    ),
  },
];

export const DEFAULT_CLOSING_SCHEDULE: ClosingScheduleState = {
  language: 'en',
  timeValue: '21:00',
  pendingOnly: false,
  includeStaffBreakdown: true,
  savedLabel: null,
};

export const CLOSING_PERSONAS: Record<MerchantPersonaId, ClosingPersonaData> = {
  solo_pharmacy: {
    id: 'solo_pharmacy',
    shortLabel: 'Shree Enterprises',
    businessName: 'Shree Enterprises',
    roleSummary: 'Pharmacy retail · daily closing summary',
    totalCollectedFormatted: '₹48,200',
    upiFormatted: '₹31,400',
    cardFormatted: '₹16,800',
    pendingAlert: buildLanguageRecord(
      (code) => TRANSLATION_EXTENSIONS[code].closingExt.personas.solo_pharmacy.pendingAlert
    ),
    closingMessage: buildLanguageRecord(
      (code) => TRANSLATION_EXTENSIONS[code].closingExt.personas.solo_pharmacy.closingMessage
    ),
    supplierReminder: {
      label: 'Distributor payable',
      vendor: 'Pharma distributor',
      amountFormatted: '₹6,450',
      note: 'Reminder only — not synced with accounting or bank.',
    },
  },
  multi_staff_hardware: {
    id: 'multi_staff_hardware',
    shortLabel: 'Four-staff hardware store',
    businessName: 'Shree Hardware Store',
    roleSummary: '4 counters · staff-wise closing review',
    totalCollectedFormatted: '₹92,650',
    upiFormatted: '₹54,200',
    cardFormatted: '₹38,450',
    pendingAlert: buildLanguageRecord(
      (code) =>
        TRANSLATION_EXTENSIONS[code].closingExt.personas.multi_staff_hardware.pendingAlert
    ),
    closingMessage: buildLanguageRecord(
      (code) =>
        TRANSLATION_EXTENSIONS[code].closingExt.personas.multi_staff_hardware.closingMessage
    ),
    staffEntries: [
      {
        id: 'staff_ramesh',
        name: 'Ramesh',
        counterLabel: 'Counter 1',
        upiFormatted: '₹17,200',
        cardFormatted: '₹11,200',
        totalFormatted: '₹28,400',
        transactionCount: 29,
        initialNeedsCheck: false,
      },
      {
        id: 'staff_suresh',
        name: 'Suresh',
        counterLabel: 'Counter 2',
        upiFormatted: '₹14,500',
        cardFormatted: '₹9,650',
        totalFormatted: '₹24,150',
        transactionCount: 21,
        initialNeedsCheck: true,
      },
      {
        id: 'staff_priya',
        name: 'Priya',
        counterLabel: 'Paint Desk',
        upiFormatted: '₹13,100',
        cardFormatted: '₹9,500',
        totalFormatted: '₹22,600',
        transactionCount: 18,
        initialNeedsCheck: false,
      },
      {
        id: 'staff_karan',
        name: 'Karan',
        counterLabel: 'Yard Pickup',
        upiFormatted: '₹9,400',
        cardFormatted: '₹8,100',
        totalFormatted: '₹17,500',
        transactionCount: 14,
        initialNeedsCheck: false,
      },
    ],
  },
};

export function formatTime12Hour(timeValue: string): string {
  const [hourStr, minuteStr] = timeValue.split(':');
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  if (Number.isNaN(hour) || Number.isNaN(minute)) return timeValue;
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${String(minute).padStart(2, '0')} ${period}`;
}
