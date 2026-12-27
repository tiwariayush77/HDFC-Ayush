import type { MerchantPersonaId } from './dailyClosing';

/**
 * Stage 7.2C — Deterministic Connected Business Context demo data.
 * Strictly isolated per persona and separate from:
 * - Dataset 1 (22 Dec BizView baseline ₹11,58,754.00)
 * - Stage 7.2B solo reminder (₹6,450)
 * - Case A (UPI-CASE-A-001) & Case B (ST-241224-018)
 */

export type UploadSourceKind = 'supplier_bill' | 'khatabook_export';
export type AccountingPlatformId = 'tallyprime' | 'zoho_books';
export type ConnectedSourceKind = UploadSourceKind | AccountingPlatformId;

export interface ConfirmedSupplierContext {
  personaId: MerchantPersonaId;
  sourceKind: ConnectedSourceKind;
  sourceType: 'upload' | 'accounting_simulation';
  sourceLabel: string;
  connectionStatus: string;
  supplierName: string;
  amountFormatted: string;
  dueDate: string;
  selectedFileName?: string;
}

export interface AccountingPlatformOption {
  id: AccountingPlatformId;
  name: string;
  shortDescription: string;
  dataAccessItems: readonly string[];
  samplePayable: {
    supplierName: string;
    amountFormatted: string;
    dueDate: string;
  };
}

export const SOLO_UPLOAD_OPTIONS: ReadonlyArray<{
  id: UploadSourceKind;
  label: string;
  acceptedTypes: string;
  sampleFileName: string;
  sourceLabel: string;
}> = [
  {
    id: 'supplier_bill',
    label: 'Upload supplier bill (PDF/image)',
    acceptedTypes: '.pdf,image/*',
    sampleFileName: 'sharma_pharma_invoice_sample.pdf',
    sourceLabel: 'Uploaded supplier bill',
  },
  {
    id: 'khatabook_export',
    label: 'Upload Khatabook export (PDF/Excel)',
    acceptedTypes: '.pdf,.xlsx,.xls,.csv',
    sampleFileName: 'khatabook_payable_export_sample.xlsx',
    sourceLabel: 'Uploaded Khatabook export',
  },
];

/**
 * Isolated deterministic extraction sample for Solo Pharmacy.
 * Does NOT overwrite Stage 7.2B's ₹6,450 supplier reminder.
 */
export const SOLO_SAMPLE_EXTRACTION = {
  supplierName: 'Sharma Pharma Distributors',
  amountFormatted: '₹65,000',
  dueDate: 'Friday',
} as const;

export const ACCOUNTING_PLATFORMS: Record<
  AccountingPlatformId,
  AccountingPlatformOption
> = {
  tallyprime: {
    id: 'tallyprime',
    name: 'TallyPrime',
    shortDescription: 'Payable snapshot preview from TallyPrime ledger',
    dataAccessItems: [
      'Vendor / supplier name',
      'Pending payable amount',
      'Upcoming due date',
    ],
    samplePayable: {
      supplierName: 'Apex Steel & Fasteners',
      amountFormatted: '₹42,500',
      dueDate: 'Monday',
    },
  },
  zoho_books: {
    id: 'zoho_books',
    name: 'Zoho Books',
    shortDescription: 'Payable snapshot preview from Zoho Books bills',
    dataAccessItems: [
      'Vendor / supplier name',
      'Pending payable amount',
      'Upcoming due date',
    ],
    samplePayable: {
      supplierName: 'Bharat Pipes & Fittings',
      amountFormatted: '₹31,800',
      dueDate: 'Wednesday',
    },
  },
};

export function buildSoloConfirmedContext(
  sourceKind: UploadSourceKind,
  selectedFileName?: string
): ConfirmedSupplierContext {
  const option = SOLO_UPLOAD_OPTIONS.find((item) => item.id === sourceKind)!;
  return {
    personaId: 'solo_pharmacy',
    sourceKind,
    sourceType: 'upload',
    sourceLabel: option.sourceLabel,
    connectionStatus: 'Added',
    supplierName: SOLO_SAMPLE_EXTRACTION.supplierName,
    amountFormatted: SOLO_SAMPLE_EXTRACTION.amountFormatted,
    dueDate: SOLO_SAMPLE_EXTRACTION.dueDate,
    selectedFileName: selectedFileName || option.sampleFileName,
  };
}

export function buildAccountingConfirmedContext(
  platformId: AccountingPlatformId
): ConfirmedSupplierContext {
  const platform = ACCOUNTING_PLATFORMS[platformId];
  return {
    personaId: 'multi_staff_hardware',
    sourceKind: platformId,
    sourceType: 'accounting_simulation',
    sourceLabel: `${platform.name} connection (preview)`,
    connectionStatus: 'Preview connection (not live)',
    supplierName: platform.samplePayable.supplierName,
    amountFormatted: platform.samplePayable.amountFormatted,
    dueDate: platform.samplePayable.dueDate,
  };
}
