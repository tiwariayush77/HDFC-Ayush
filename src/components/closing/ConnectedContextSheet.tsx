import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Info,
  Link2,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ACCOUNTING_PLATFORMS,
  buildAccountingConfirmedContext,
  buildSoloConfirmedContext,
  SOLO_SAMPLE_EXTRACTION,
  SOLO_UPLOAD_OPTIONS,
  type AccountingPlatformId,
  type ConfirmedSupplierContext,
  type UploadSourceKind,
} from '../../data/connectedContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSelector } from '../shell/LanguageSelector';
import { type MerchantPersonaId } from '../../data/dailyClosing';

interface ConnectedContextSheetProps {
  personaId: MerchantPersonaId;
  confirmedContext: ConfirmedSupplierContext | null;
  tourCompact?: boolean;
  onConfirmContext: (context: ConfirmedSupplierContext) => void;
  onDisconnectContext: () => void;
  onClose: () => void;
}

type SoloDraftState =
  | { stage: 'idle' }
  | { stage: 'extracting'; sourceKind: UploadSourceKind; fileName: string; isRealFile: boolean }
  | { stage: 'review'; sourceKind: UploadSourceKind; fileName: string; isRealFile: boolean };

/**
 * Embedded Connected Business Context sheet (Stage 7.2C).
 * - Solo Pharmacy: Upload supplier bill / Khatabook export -> simulated extraction -> review -> confirm/cancel.
 * - Four-Staff Hardware Store: TallyPrime / Zoho Books -> access explanation -> consent -> simulated connection.
 * No real file parsing, credentials, live sync, or promotional offers.
 */
export function ConnectedContextSheet({
  personaId,
  confirmedContext,
  tourCompact = false,
  onConfirmContext,
  onDisconnectContext,
  onClose,
}: ConnectedContextSheetProps) {
  const { t, ext } = useLanguage();
  const c = ext.connectedContext;
  const localizedPersona = ext.closingExt.personas[personaId];
  const isSolo = personaId === 'solo_pharmacy';

  const [soloDraft, setSoloDraft] = useState<SoloDraftState>({ stage: 'idle' });
  const [selectedPlatform, setSelectedPlatform] =
    useState<AccountingPlatformId | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadKindRef = useRef<UploadSourceKind>('supplier_bill');
  const extractTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSoloDraft({ stage: 'idle' });
    setSelectedPlatform(null);
  }, [personaId]);

  useEffect(() => {
    return () => {
      if (extractTimerRef.current !== null) {
        window.clearTimeout(extractTimerRef.current);
      }
    };
  }, []);

  const beginSimulatedExtraction = (
    sourceKind: UploadSourceKind,
    fileName: string,
    isRealFile: boolean
  ) => {
    if (extractTimerRef.current !== null) {
      window.clearTimeout(extractTimerRef.current);
    }
    setSoloDraft({ stage: 'extracting', sourceKind, fileName, isRealFile });
    extractTimerRef.current = window.setTimeout(() => {
      setSoloDraft({ stage: 'review', sourceKind, fileName, isRealFile });
      extractTimerRef.current = null;
    }, 650);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    beginSimulatedExtraction(pendingUploadKindRef.current, file.name, true);
  };

  const handleTriggerFilePicker = (kind: UploadSourceKind, accept: string) => {
    pendingUploadKindRef.current = kind;
    if (fileInputRef.current) {
      fileInputRef.current.accept = accept;
      fileInputRef.current.click();
    }
  };

  const handleConfirmSolo = () => {
    if (soloDraft.stage !== 'review') return;
    const context = buildSoloConfirmedContext(
      soloDraft.sourceKind,
      soloDraft.fileName
    );
    onConfirmContext(context);
    setSoloDraft({ stage: 'idle' });
  };

  const handleCancelSolo = () => {
    if (extractTimerRef.current !== null) {
      window.clearTimeout(extractTimerRef.current);
      extractTimerRef.current = null;
    }
    setSoloDraft({ stage: 'idle' });
  };

  const handleConfirmAccounting = () => {
    if (!selectedPlatform) return;
    onConfirmContext(buildAccountingConfirmedContext(selectedPlatform));
    setSelectedPlatform(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Connected business context"
    >
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={handleFileChange}
        aria-hidden="true"
      />

      <button
        type="button"
        aria-label="Close connected business context"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 transition-opacity duration-200"
      />

      <div
        data-tour="connected-context-sheet"
        className={`relative z-10 mx-auto flex w-full max-w-[430px] flex-col rounded-t-[24px] bg-white shadow-[0_-8px_32px_rgba(16,24,40,0.22)] ${
          tourCompact ? 'max-h-[58vh]' : 'max-h-[84vh]'
        }`}
      >
        {/* Handle */}
        <div className="flex justify-center pt-2.5 pb-1">
          <span className="h-1 w-10 rounded-full bg-[#D0D5DF]" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-[#EDF0F5] px-4 pb-3 pt-1 md:px-6">
          <div className="min-w-0">
            <h2 className="text-[16.5px] font-bold text-[#1A1F2C]">
              {c.title}
            </h2>
            <p className="mt-0.5 text-[12px] text-[#5B6472]">
              {localizedPersona.shortLabel}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageSelector variant="onLight" />
            <button
              type="button"
              onClick={onClose}
              aria-label={c.closeAria}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#343B48] hover:bg-[#F2F4F8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 md:px-6">
          {/* Confirmed context summary (always shown once confirmed for this persona) */}
          {confirmedContext && (
            <section
              aria-label="Confirmed supplier context"
              className="rounded-[14px] border border-[#BCE0D2] bg-[#F2FAF6] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#0B6B4F]"
                    strokeWidth={2.2}
                  />
                  <p className="text-[13.5px] font-semibold text-[#0B6B4F]">
                    {c.addedBadge}
                  </p>
                </div>
                <span className="rounded-[6px] border border-[#B6D9CA] bg-white px-2 py-0.5 text-[11px] font-medium text-[#343B48]">
                  {c.savedHeading}
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-2 border-t border-[#D6EBE2] pt-3 text-[13px] sm:grid-cols-2">
                <div>
                  <dt className="text-[11.5px] text-[#5B6472]">{c.supplierLabel}</dt>
                  <dd className="font-semibold text-[#1A1F2C]">
                    {confirmedContext.supplierName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#5B6472]">{c.amountLabel}</dt>
                  <dd className="font-bold text-[#1A1F2C] tabular-nums">
                    {confirmedContext.amountFormatted}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#5B6472]">{c.dueDateLabel}</dt>
                  <dd className="font-medium text-[#1A1F2C]">
                    {confirmedContext.dueDate}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11.5px] text-[#5B6472]">{c.sourceLabel}</dt>
                  <dd className="font-medium text-[#1A1F2C]">
                    {confirmedContext.sourceLabel}
                  </dd>
                </div>
              </dl>

              {confirmedContext.selectedFileName && (
                <p className="text-[11.5px] text-[#5B6472]">
                  {c.chooseSampleFile}: {confirmedContext.selectedFileName}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D6EBE2] pt-3">
                <p className="text-[11.5px] text-[#343B48]">
                  {c.noPaymentNote}
                </p>
                <button
                  type="button"
                  onClick={onDisconnectContext}
                  className="inline-flex items-center gap-1 rounded-[8px] border border-[#D4DAE4] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#343B48] transition-colors hover:border-[#C93B3B] hover:text-[#C93B3B]"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>{c.removeContextCta}</span>
                </button>
              </div>
            </section>
          )}

          {/* SOLO PHARMACY — Upload supplier bill / Khatabook export */}
          {isSolo && (
            <section aria-label="Upload supplier information" className="space-y-3">
              {soloDraft.stage === 'extracting' && (
                <div className="flex items-center gap-3 rounded-[14px] border border-[#DCE5F5] bg-[#F4F7FD] p-4">
                  <Loader2
                    className="h-5 w-5 shrink-0 animate-spin text-[#1349C5]"
                    strokeWidth={2}
                  />
                  <div className="text-[13px]">
                    <p className="font-semibold text-[#1A1F2C]">
                      Preparing preview…
                    </p>
                    <p className="text-[12px] text-[#5B6472]">
                      {soloDraft.fileName}
                    </p>
                  </div>
                </div>
              )}

              {soloDraft.stage === 'review' && (
                <div className="space-y-3 rounded-[14px] border border-[#E2D2B6] bg-[#FFFBF2] p-4">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#8A4A06]">
                      Review supplier details (sample)
                    </p>
                    <p className="mt-1 text-[12px] text-[#5B6472]">
                      {soloDraft.isRealFile
                        ? `You selected "${soloDraft.fileName}". Automatic file reading isn't available here yet, so sample details are shown below.`
                        : `Sample supplier details loaded from "${soloDraft.fileName}".`}
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 gap-2.5 rounded-[10px] border border-[#EFE3CC] bg-white p-3 text-[13px] sm:grid-cols-3">
                    <div>
                      <dt className="text-[11.5px] text-[#5B6472]">{c.supplierLabel}</dt>
                      <dd className="font-semibold text-[#1A1F2C]">
                        {SOLO_SAMPLE_EXTRACTION.supplierName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11.5px] text-[#5B6472]">{c.amountLabel}</dt>
                      <dd className="font-bold text-[#1A1F2C] tabular-nums">
                        {SOLO_SAMPLE_EXTRACTION.amountFormatted}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11.5px] text-[#5B6472]">{c.dueDateLabel}</dt>
                      <dd className="font-medium text-[#1A1F2C]">
                        {SOLO_SAMPLE_EXTRACTION.dueDate}
                      </dd>
                    </div>
                  </dl>

                  <p className="text-[11.5px] text-[#5B6472]">
                    {c.notConnectedNote}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmSolo}
                      className="inline-flex h-10 flex-1 items-center justify-center rounded-[8px] bg-[#082468] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#0B3087]"
                    >
                      {c.confirmAddCta}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelSolo}
                      className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#D4DAE4] bg-white px-4 text-[13px] font-semibold text-[#343B48] transition-colors hover:bg-[#F5F7FA]"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                </div>
              )}

              {soloDraft.stage === 'idle' && (
                <div className="space-y-2.5">
                  <p className="text-[13px] font-semibold text-[#1A1F2C]">
                    {confirmedContext
                      ? 'Replace with another upload source'
                      : 'Add supplier payable information'}
                  </p>
                  {SOLO_UPLOAD_OPTIONS.map((option) => {
                    const Icon =
                      option.id === 'supplier_bill' ? FileText : FileSpreadsheet;
                    return (
                      <div
                        key={option.id}
                        className="rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] p-3.5"
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#DCE3EE] bg-white text-[#1349C5]">
                            <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                              {option.id === 'supplier_bill'
                                ? c.sourceUploadTitle
                                : c.sourceKhatabookTitle}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                              {option.id === 'supplier_bill'
                                ? c.sourceUploadSub
                                : c.sourceKhatabookSub}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  beginSimulatedExtraction(
                                    option.id,
                                    option.sampleFileName,
                                    false
                                  )
                                }
                                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-[#1349C5] px-3 text-[12px] font-semibold text-white hover:bg-[#0F3DAA]"
                              >
                                <span>{c.chooseSampleFile}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleTriggerFilePicker(
                                    option.id,
                                    option.acceptedTypes
                                  )
                                }
                                className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-[#C9D6EC] bg-white px-3 text-[12px] font-semibold text-[#1349C5] hover:bg-[#EEF3FC]"
                              >
                                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                                <span>{c.sourceUploadTitle}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* FOUR-STAFF HARDWARE STORE — TallyPrime / Zoho Books simulation */}
          {!isSolo && (
            <section aria-label="Accounting connection previews" className="space-y-3">
              {selectedPlatform ? (
                /* Step 2 & 3: Data access explanation + consent review */
                <div className="space-y-3 rounded-[14px] border border-[#DCE5F5] bg-[#F4F7FD] p-4">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#1349C5]"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[14px] font-semibold text-[#1A1F2C]">
                        Review {ACCOUNTING_PLATFORMS[selectedPlatform].name}{' '}
                        connection preview
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#5B6472]">
                        No credentials are requested for this preview.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[10px] border border-[#E2E9F7] bg-white p-3 text-[12.5px]">
                    <p className="font-semibold text-[#1A1F2C]">
                      Read-only information preview:
                    </p>
                    <ul className="mt-1.5 space-y-1 text-[#343B48]">
                      {ACCOUNTING_PLATFORMS[selectedPlatform].dataAccessItems.map(
                        (item) => (
                          <li key={item}>• {item}</li>
                        )
                      )}
                    </ul>
                    <p className="mt-2 border-t border-[#EDF0F5] pt-2 text-[11.5px] text-[#5B6472]">
                      Sample payable preview:{' '}
                      <strong className="text-[#1A1F2C]">
                        {
                          ACCOUNTING_PLATFORMS[selectedPlatform].samplePayable
                            .supplierName
                        }
                      </strong>{' '}
                      ·{' '}
                      {
                        ACCOUNTING_PLATFORMS[selectedPlatform].samplePayable
                          .amountFormatted
                      }{' '}
                      (due{' '}
                      {
                        ACCOUNTING_PLATFORMS[selectedPlatform].samplePayable
                          .dueDate
                      }
                      )
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmAccounting}
                      className="inline-flex h-10 flex-1 items-center justify-center rounded-[8px] bg-[#082468] px-4 text-[13px] font-semibold text-white hover:bg-[#0B3087]"
                    >
                      Confirm preview connection
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedPlatform(null)}
                      className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#D4DAE4] bg-white px-4 text-[13px] font-semibold text-[#343B48] hover:bg-[#F5F7FA]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-[13px] font-semibold text-[#1A1F2C]">
                    {confirmedContext
                      ? 'Switch accounting source'
                      : 'Connect an accounting source (preview)'}
                  </p>
                  {(Object.keys(ACCOUNTING_PLATFORMS) as AccountingPlatformId[]).map(
                    (platformId) => {
                      const platform = ACCOUNTING_PLATFORMS[platformId];
                      const isConnected = confirmedContext?.sourceKind === platformId;
                      return (
                        <button
                          key={platform.id}
                          type="button"
                          onClick={() => setSelectedPlatform(platform.id)}
                          className="flex w-full items-center justify-between gap-3 rounded-[12px] border border-[#E6EAF2] bg-[#F8F9FC] p-3.5 text-left transition-colors hover:border-[#1349C5] hover:bg-white"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#DCE3EE] bg-white text-[#1349C5]">
                              <Link2 className="h-[18px] w-[18px]" strokeWidth={1.9} />
                            </span>
                            <div>
                              <p className="text-[13.5px] font-semibold text-[#1A1F2C]">
                                {platform.name}
                              </p>
                              <p className="mt-0.5 text-[11.5px] text-[#5B6472]">
                                {platform.shortDescription}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 text-[12px] font-semibold text-[#1349C5]">
                            {isConnected ? 'Connected' : 'Review'}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              )}
            </section>
          )}

          {/* Honest prototype boundary notice */}
          <div className="flex items-start gap-2 rounded-[10px] border border-[#E2E6EE] bg-[#F5F7FA] p-3 text-[11.5px] leading-relaxed text-[#5B6472]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1349C5]" strokeWidth={2} />
            <p>{c.introNote}</p>
          </div>
        </div>

        <footer className="border-t border-[#EDF0F5] bg-white px-4 py-3 pb-safe md:px-6">
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-full items-center justify-center rounded-[10px] border border-[#D4DAE4] bg-white px-4 text-[14px] font-semibold text-[#1A1F2C] hover:bg-[#F5F7FA]"
          >
            {c.doneCta}
          </button>
        </footer>
      </div>
    </div>
  );
}
