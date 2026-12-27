import { BIZVIEW_BASELINE } from '../data/baseline';
import { CASE_A_TRANSACTION } from '../data/caseA';
import { CASE_B_SETTLEMENT } from '../data/caseB';
import { CLOSING_PERSONAS } from '../data/dailyClosing';

export const TRANSACTION_REPORT_FILENAME =
  'SmartHub_Vyapar_Transaction_Report_Sample.csv';

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export interface TransactionReportCsvResult {
  filename: string;
  rowCount: number;
  csvContent: string;
}

/**
 * Generates an illustrative CSV transaction report using strictly the existing
 * deterministic local demo datasets. Not a bank-generated statement.
 */
export function buildTransactionReportCsv(): TransactionReportCsvResult {
  const soloClosing = CLOSING_PERSONAS.solo_pharmacy;

  const headers = [
    'Dataset Label',
    'Record Type',
    'Reference',
    'Date',
    'Time',
    'Outlet / Source',
    'Payment Mode',
    'Amount (INR)',
    'Status',
    'Notes',
  ];

  const rows: string[][] = [
    [
      'Sample Data (Not a bank statement)',
      'BizView Daily Summary',
      'BASELINE-221226',
      BIZVIEW_BASELINE.dateFull,
      '-',
      `${BIZVIEW_BASELINE.merchantName} (${BIZVIEW_BASELINE.locationsLabel})`,
      'All modes (summary)',
      '1158754.00',
      'Settled',
      `Aggregate summary across ${BIZVIEW_BASELINE.transactionCount} transactions; deductions INR 0.00; pending INR 0.00. Individual transaction rows unavailable.`,
    ],
    [
      'Sample Data (Not a bank statement)',
      'Daily Closing Summary (Separate from 22 Dec total)',
      'CLOSING-SOLO-DEMO',
      'Closing summary day',
      '-',
      soloClosing.shortLabel,
      'UPI / Card',
      '48200.00',
      'Closing summary',
      `UPI ${soloClosing.upiFormatted} | Card ${soloClosing.cardFormatted}. Separate from 22 Dec total.`,
    ],
    [
      'Sample Data (Not a bank statement)',
      'Pending UPI Payment',
      CASE_A_TRANSACTION.reference,
      CASE_A_TRANSACTION.date,
      CASE_A_TRANSACTION.time,
      CASE_A_TRANSACTION.outlet,
      CASE_A_TRANSACTION.mode,
      '150.00',
      CASE_A_TRANSACTION.summaryStatus,
      'Customer debit recorded; final acquirer confirmation not matched; settlement credit pending. Separate from 22 Dec total.',
    ],
    [
      'Sample Data (Not a bank statement)',
      'Settlement Batch',
      CASE_B_SETTLEMENT.reference,
      CASE_B_SETTLEMENT.date,
      '-',
      'Settlement batch',
      'Net Settlement',
      '16560.00',
      CASE_B_SETTLEMENT.summaryStatus,
      'Gross INR 16800.00; verified deductions INR 118.00 (INR 100 processing + INR 18 GST); expected net INR 16682.00; bank credit INR 16560.00; unmatched INR 122.00. Separate from 22 Dec total.',
    ],
  ];

  const preamble = [
    'HDFC SmartHub Vyapar — Sample Transaction Report',
    'NOTICE: Contains sample data only. NOT an official or bank-generated statement.',
  ];

  const csvLines = [
    ...preamble.map(escapeCsvCell),
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  return {
    filename: TRANSACTION_REPORT_FILENAME,
    rowCount: rows.length,
    csvContent: csvLines.join('\r\n'),
  };
}

export function triggerTransactionReportDownload(): TransactionReportCsvResult {
  const result = buildTransactionReportCsv();
  const blob = new Blob([result.csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = result.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return result;
}
