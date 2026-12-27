import { ArrowLeft, ShieldCheck, Volume2, VolumeX, X } from 'lucide-react';
import type { CrossSellRecommendation } from '../../data/recommendations';
import { TOUR_OFFER_COPY, TOUR_OFFER_HEADING } from '../../data/tourSteps';

interface TourOfferInterludeCardProps {
  recommendation: CrossSellRecommendation;
  audioStatus: 'idle' | 'playing' | 'muted' | 'blocked' | 'unavailable';
  onToggleAudio: () => void;
  onExplore: () => void;
  onNotNow: () => void;
  onBack: () => void;
  onSkip: () => void;
}

/**
 * Optional single-offer interlude surfaced during onboarding ONLY when the
 * centralized cross-selling engine marks an approved recommendation eligible.
 */
export function TourOfferInterludeCard({
  recommendation,
  audioStatus,
  onToggleAudio,
  onExplore,
  onNotNow,
  onBack,
  onSkip,
}: TourOfferInterludeCardProps) {
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[80] flex items-center justify-center bg-[#0A142A]/35 px-4 backdrop-blur-[1.5px]"
      role="dialog"
      aria-modal="true"
      aria-label={TOUR_OFFER_HEADING}
    >
      <div className="mx-auto w-full max-w-[396px] overflow-hidden rounded-[18px] border border-[#2C6BA8]/65 bg-gradient-to-br from-[#00315F] to-[#004C8F] text-white shadow-[0_20px_48px_rgba(0,25,52,0.48)]">
        <div className="h-[3px] w-full bg-[#ED232A]" aria-hidden="true" />

        <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#E5EFF9]">
            Optional suggestion
          </span>
          <div className="flex items-center gap-1">
            {audioStatus === 'blocked' ? (
              <button
                type="button"
                onClick={onToggleAudio}
                aria-label="Tap to enable tour sound"
                className="inline-flex h-6 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/22"
              >
                <VolumeX className="h-3 w-3" strokeWidth={2.2} />
                <span>Sound</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleAudio}
                disabled={audioStatus === 'unavailable'}
                aria-label={
                  audioStatus === 'playing' ? 'Mute tour sound' : 'Enable tour sound'
                }
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#E5EFF9] transition-colors hover:bg-white/14 hover:text-white disabled:opacity-40"
              >
                {audioStatus === 'playing' ? (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={2.1} />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={2.1} />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onSkip}
              aria-label="Exit guided tour"
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#E5EFF9] transition-colors hover:bg-white/14 hover:text-white"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        <div className="px-4 pb-4">
          <h3 className="text-[16px] font-bold leading-snug tracking-[-0.01em] text-white">
            {TOUR_OFFER_HEADING}
          </h3>
          <p className="mt-1 text-[12.5px] leading-[1.45] text-[#E5EFF9]">
            {TOUR_OFFER_COPY}
          </p>

          {/* Single eligible recommendation only — never a catalogue */}
          <div className="mt-3.5 rounded-[12px] border border-white/16 bg-[#00254A]/65 p-3.5">
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/18 bg-white/10 text-white"
                aria-hidden="true"
              >
                <ShieldCheck className="h-5 w-5" strokeWidth={1.85} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-[#E5EFF9]/80">
                  {recommendation.badgeLabel}
                </p>
                <p className="mt-0.5 text-[14.5px] font-semibold leading-snug text-white">
                  {recommendation.title}
                </p>
                <p className="mt-1 text-[12px] leading-[1.42] text-[#E5EFF9]">
                  {recommendation.observedDescription}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-[8px] bg-white px-4 text-[13px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={onNotNow}
              className="inline-flex h-10 items-center justify-center rounded-[8px] border border-white/30 bg-white/10 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              Not now
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/15 px-4 py-2.5">
          <button
            type="button"
            onClick={onSkip}
            className="rounded-md px-1.5 py-1 text-[12px] font-semibold text-[#E5EFF9] hover:bg-white/12 hover:text-white"
          >
            Skip Tour
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-white/30 bg-white/10 px-2.5 text-[12px] font-semibold text-white hover:bg-white/18"
          >
            <ArrowLeft className="h-3 w-3" strokeWidth={2} />
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
}
