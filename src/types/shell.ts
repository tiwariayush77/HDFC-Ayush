export type NavTabId =
  | 'bizview'
  | 'transaction'
  | 'payments'
  | 'settlements'
  | 'profile';

export interface ShellNavItem {
  id: NavTabId;
  label: string;
}

export const SHELL_NAV_ITEMS: ShellNavItem[] = [
  { id: 'bizview', label: 'BizView' },
  { id: 'transaction', label: 'Transaction' },
  { id: 'payments', label: 'Payments' },
  { id: 'settlements', label: 'Settlements' },
  { id: 'profile', label: 'Profile' },
];

/** Exact uploaded official Brandfetch HDFC Bank asset (idRmJCluhr, 798x798 JPEG) */
export const HDFC_LOGO_SRC = '/assets/aistudio/idRmJCluhr_1798092563466_53f0da6e.jpeg';

export const MERCHANT_IDENTITY = {
  name: 'Shree Enterprises',
  locationsLabel: '48 Locations',
  activeDateLabel: 'Today, 22 Dec 2026',
} as const;
