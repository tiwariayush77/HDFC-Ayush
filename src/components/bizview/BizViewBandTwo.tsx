import {
  ArrowDown,
  ChevronRight,
  FileSpreadsheet,
  Landmark,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Volume2,
} from 'lucide-react';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';
import { triggerTransactionReportDownload } from '../../utils/transactionReportCsv';

interface BizViewBandTwoProps {
  suppressPromotions?: boolean;
  onOpenReportsGuide?: () => void;
  onActionNotice: (message: string) => void;
}

export function BizViewBandTwo({
  suppressPromotions = false,
  onOpenReportsGuide,
  onActionNotice,
}: BizViewBandTwoProps) {
  const { t } = useLanguage();

  const orderItems = [
    { id: 'qr', label: t.bizview.orderQr, Icon: QrCode, isAccent: true },
    { id: 'soundbox', label: t.bizview.orderSoundbox, Icon: Volume2, isAccent: true },
    { id: 'more', label: t.bizview.orderMore, Icon: ChevronRight, isAccent: false },
  ] as const;

  const reportItems = [
    { id: 'transaction', label: t.bizview.reportTransaction, Icon: ReceiptText, available: true },
    { id: 'settlement', label: t.bizview.reportSettlement, Icon: Landmark, available: false },
    { id: 'mpr', label: t.bizview.reportMpr, Icon: FileSpreadsheet, available: false },
  ] as const;

  const handleDownloadTransactionReport = () => {
    const file = triggerTransactionReportDownload();
    onActionNotice(
      formatTemplate(t.bizview.reportDownloadedNotice, {
        filename: file.filename,
      }),
    );
  };

  return (
    <section aria-label={`${t.bizview.orderAndRequest} / ${t.bizview.reports}`} className="space-y-5">
      {/* Order and request (reference 02) */}
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          {t.bizview.orderAndRequest}
        </h2>

        <div className="mt-3 rounded-[14px] border border-[#EDF0F5] bg-[#F5F7FA] px-3 py-5">
          <div className="grid grid-cols-3 gap-2">
            {orderItems.map(({ id, label, Icon, isAccent }) => (
              <button
                key={id}
                type="button"
                onClick={() =>
                  onActionNotice(
                    formatTemplate(t.bizview.orderUnavailableNotice, { label }),
                  )
                }
                className="flex min-h-[76px] flex-col items-center justify-center gap-2.5 rounded-[12px] p-2 transition-colors duration-150 hover:bg-white/80 active:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBEEF4]">
                  <Icon
                    className={`h-[22px] w-[22px] ${
                      isAccent ? 'text-[#1349C5]' : 'text-[#343B48]'
                    }`}
                    strokeWidth={1.8}
                  />
                </span>
                <span className="text-center text-[13px] font-medium text-[#1A1F2C]">
                  {label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Reports (reference 02) */}
      <div className="rounded-[14px] border border-[#EDF0F5] bg-[#F5F7FA] p-4">
        <button
          type="button"
          onClick={() => {
            if (onOpenReportsGuide) {
              onOpenReportsGuide();
            } else {
              handleDownloadTransactionReport();
            }
          }}
          className="flex w-full items-center justify-between gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
        >
          <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
            {t.bizview.reports}
          </h2>
          <ChevronRight className="h-5 w-5 text-[#343B48]" strokeWidth={2} />
        </button>

        <p className="mt-1 text-[13px] text-[#5B6472]">
          {t.bizview.reportsSubtitle}
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {reportItems.map(({ id, label, Icon, available }) =>
            available ? (
              <button
                key={id}
                type="button"
                onClick={handleDownloadTransactionReport}
                aria-label={`${t.bizview.reportTransaction} CSV`}
                className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[12px] p-2 transition-colors duration-150 hover:bg-white/80 active:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
              >
                <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#EBEEF4]">
                  <Icon
                    className="h-[23px] w-[23px] text-[#1349C5]"
                    strokeWidth={1.75}
                  />
                  <span
                    className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#082468] text-white ring-2 ring-[#F5F7FA]"
                    aria-hidden="true"
                  >
                    <ArrowDown className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                </span>
                <span className="text-center text-[13px] font-semibold text-[#1A1F2C]">
                  {label}
                </span>
                <span className="text-center text-[10.5px] font-medium text-[#1349C5]">
                  {t.common.csvReady}
                </span>
              </button>
            ) : (
              <div
                key={id}
                aria-disabled="true"
                className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[12px] p-2 opacity-60"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EBEEF4]">
                  <Icon
                    className="h-[23px] w-[23px] text-[#6F7682]"
                    strokeWidth={1.75}
                  />
                </span>
                <span className="text-center text-[13px] font-medium text-[#5B6472]">
                  {label}
                </span>
                <span className="text-center text-[10.5px] text-[#7B8494]">
                  {t.common.unavailable}
                </span>
              </div>
            ),
          )}
        </div>

        <div className="mt-4 border-t border-[#E2E6EE] pt-3.5 text-center">
          <p className="text-[12.5px] font-medium text-[#7B8494]">
            {t.bizview.customReportsUnavailable}
          </p>
        </div>
      </div>

      {/* Shop & Home Insurance banner */}
      {!suppressPromotions && (
        <button
          type="button"
          onClick={() => onActionNotice(t.bizview.shopBannerNotice)}
          className="flex w-full items-center justify-between gap-3 rounded-[14px] px-4 py-4 text-left text-white shadow-[0_2px_8px_rgba(11,77,63,0.16)] transition-opacity duration-150 hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F7659]/50"
          style={{
            background:
              'linear-gradient(112deg, #0D5B47 0%, #10795E 65%, #168E6F 100%)',
          }}
        >
          <div className="min-w-0">
            <p className="text-[16px] font-bold leading-snug tracking-[-0.01em] text-white">
              {t.bizview.shopBannerTitle}
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-white/90">
              {t.bizview.shopBannerSubtitle}
            </p>
          </div>

          <div
            className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-white/30 bg-white/15"
            aria-hidden="true"
          >
            <ShieldCheck className="h-6 w-6 text-[#F5B301]" strokeWidth={1.9} />
          </div>
        </button>
      )}
    </section>
  );
}
