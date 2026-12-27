/**
 * Stage 7.2B — Illustrative Daily Merchant-Closing Demo Data.
 * Strictly separate from Dataset 1 (22 Dec BizView baseline ₹11,58,754.00),
 * Case A (UPI-CASE-A-001), and Case B (ST-241224-018).
 */

export type MerchantPersonaId = 'solo_pharmacy' | 'multi_staff_hardware';
export type ClosingLanguage = 'en' | 'hi' | 'ta';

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

export const CLOSING_LANGUAGES: ReadonlyArray<{
  id: ClosingLanguage;
  label: string;
  nativeLabel: string;
}> = [
  { id: 'en', label: 'English', nativeLabel: 'English' },
  { id: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी / Hinglish' },
  { id: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
];

export const CLOSING_SCHEDULE_PRESETS: readonly ClosingSchedulePreset[] = [
  {
    id: '8pm',
    timeValue: '20:00',
    label: {
      en: 'Send daily closing at 8:00 PM',
      hi: 'Har roz raat 8 baje closing bhejna.',
      ta: 'தினமும் இரவு 8 மணிக்கு அனுப்பவும்.',
    },
  },
  {
    id: '9pm',
    timeValue: '21:00',
    label: {
      en: 'Send daily closing at 9:00 PM',
      hi: 'Har roz raat 9 baje closing bhejna.',
      ta: 'தினமும் இரவு 9 மணிக்கு அனுப்பவும்.',
    },
  },
  {
    id: '10pm',
    timeValue: '22:00',
    label: {
      en: 'Send daily closing at 10:00 PM',
      hi: 'Har roz raat 10 baje closing bhejna.',
      ta: 'தினமும் இரவு 10 மணிக்கு அனுப்பவும்.',
    },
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
    pendingAlert: {
      en: 'One payment needs attention.',
      hi: 'One payment needs attention.',
      ta: 'ஒரு கட்டணம் கவனத்தில் உள்ளது.',
    },
    closingMessage: {
      en: "Today's closing: ₹48,200 collected. UPI ₹31,400 | Card ₹16,800. One payment needs attention.",
      hi: 'Aaj ka closing: ₹48,200 collected. UPI ₹31,400 | Card ₹16,800. One payment needs attention.',
      ta: 'இன்றைய முடிவு: ₹48,200 வசூல். UPI ₹31,400 | Card ₹16,800. ஒரு கட்டணம் கவனத்தில் உள்ளது.',
    },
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
    pendingAlert: {
      en: 'One counter check is pending.',
      hi: 'Ek counter ka review pending hai.',
      ta: 'ஒரு கவுண்டர் சரிபார்ப்பு நிலுவையில் உள்ளது.',
    },
    closingMessage: {
      en: "Today's closing: ₹92,650 collected. UPI ₹54,200 | Card ₹38,450. One counter check is pending.",
      hi: 'Aaj ka closing: ₹92,650 collected. UPI ₹54,200 | Card ₹38,450. Ek counter ka review pending hai.',
      ta: 'இன்றைய முடிவு: ₹92,650 வசூல். UPI ₹54,200 | Card ₹38,450. ஒரு கவுண்டர் சரிபார்ப்பு நிலுவையில் உள்ளது.',
    },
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
