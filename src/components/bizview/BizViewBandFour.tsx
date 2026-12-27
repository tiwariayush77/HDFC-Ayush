import { ChevronRight, ChevronUp, Megaphone } from 'lucide-react';

interface BizViewBandFourProps {
  onGoToTop: () => void;
  onActionNotice: (message: string) => void;
}

export function BizViewBandFour({
  onGoToTop,
  onActionNotice,
}: BizViewBandFourProps) {
  return (
    <section aria-label="Know your customer" className="space-y-6">
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1A1F2C]">
          Know your customer
        </h2>

        <div className="mt-3 flex flex-col gap-3">
          {/* Top card: 0 offers currently active */}
          <button
            type="button"
            onClick={() =>
              onActionNotice('Offers management is not available here yet.')
            }
            className="flex w-full items-center justify-between gap-2 rounded-[14px] border border-[#E6EAF2] bg-[#F4F6FA] p-4 text-left transition-colors duration-150 hover:bg-[#EDF0F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
          >
            <div>
              <p className="text-[16px] font-bold leading-snug text-[#1349C5]">
                0 offers
              </p>
              <p className="text-[15px] font-semibold leading-snug text-[#1A1F2C]">
                currently active
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#343B48]" strokeWidth={2} />
          </button>

          {/* Bottom card: purple marketing posts card */}
          <button
            type="button"
            onClick={() =>
              onActionNotice(
                'Shareable marketing posts are not available here yet.'
              )
            }
            className="relative flex min-h-[152px] w-full flex-col justify-between rounded-[14px] bg-[#621A75] p-4 text-left text-white shadow-[0_2px_10px_rgba(98,26,117,0.2)] transition-colors duration-150 hover:bg-[#561667] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#621A75]/50 focus-visible:ring-offset-2"
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-white/15"
                aria-hidden="true"
              >
                <Megaphone className="h-6 w-6 text-white" strokeWidth={1.8} />
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-white/90" strokeWidth={2} />
            </div>

            <p className="mt-5 max-w-[30ch] text-[15.5px] font-semibold leading-[1.35] text-white">
              Create shareable marketing posts for your customers
            </p>
          </button>
        </div>
      </div>

      {/* Go to top pill button matching reference 04 */}
      <div className="flex justify-center pb-2 pt-1">
        <button
          type="button"
          onClick={onGoToTop}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#1349C5]/75 bg-white px-5 text-[14px] font-medium text-[#1349C5] transition-colors duration-150 hover:bg-[#EEF3FC] active:bg-[#E1EAF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
        >
          <ChevronUp className="h-4 w-4" strokeWidth={2.2} />
          <span>Go to top</span>
        </button>
      </div>
    </section>
  );
}
