import { useEffect, useState } from 'react';
import { ArrowRight, Volume2, VolumeX } from 'lucide-react';
import { HDFC_LOGO_SRC } from '../../types/shell';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSelector } from '../shell/LanguageSelector';

interface TourClosingScreenProps {
  audioStatus: 'idle' | 'playing' | 'muted' | 'blocked' | 'unavailable';
  onToggleAudio: () => void;
  onComplete: () => void;
}

/**
 * Dedicated warm closing welcome screen for the onboarding journey.
 * Uses the existing official HDFC Bank logo asset and respects reduced-motion preferences.
 */
export function TourClosingScreen({
  audioStatus,
  onToggleAudio,
  onComplete,
}: TourClosingScreenProps) {
  const { t } = useLanguage();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage(4);
      return;
    }

    const t1 = window.setTimeout(() => setStage(1), 80);
    const t2 = window.setTimeout(() => setStage(2), 560);
    const t3 = window.setTimeout(() => setStage(3), 920);
    const t4 = window.setTimeout(() => setStage(4), 1240);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, []);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center bg-[#001F3F]/80 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.tour.closingBrandLine} — HDFC SmartHub Vyapar`}
    >
      <div className="relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-gradient-to-b from-[#002850] via-[#00315F] to-[#004C8F] text-white sm:h-auto sm:min-h-[600px] sm:rounded-[24px] sm:border sm:border-white/16 sm:shadow-[0_24px_64px_rgba(0,20,45,0.52)]">
        {/* Restrained HDFC red top accent bar */}
        <div className="h-[4px] w-full shrink-0 bg-[#ED232A]" aria-hidden="true" />

        {/* Subtle slow ambient brand shapes — no particles, confetti, or spinning */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="absolute -top-20 -right-16 h-60 w-60 rounded-full bg-[#1C64B3]/25 blur-3xl transition-transform duration-[2600ms] ease-out motion-reduce:transition-none"
            style={{
              transform: stage >= 1 ? 'translate(0px, 8px) scale(1.04)' : 'translate(10px, -6px) scale(0.96)',
            }}
          />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#00509E]/35 blur-3xl transition-transform duration-[2800ms] ease-out motion-reduce:transition-none"
            style={{
              transform: stage >= 1 ? 'translate(6px, -6px) scale(1.04)' : 'translate(-8px, 8px) scale(0.96)',
            }}
          />
          <div
            className="absolute bottom-24 right-0 h-[2px] w-28 bg-gradient-to-l from-[#ED232A]/70 to-transparent transition-all duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 2 ? 1 : 0,
              transform: stage >= 2 ? 'translateX(0)' : 'translateX(20px)',
            }}
          />
          <div
            className="absolute top-28 left-0 h-[2px] w-20 bg-gradient-to-r from-[#5FA0E6]/65 to-transparent transition-all duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 1 ? 1 : 0,
              transform: stage >= 1 ? 'translateX(0)' : 'translateX(-18px)',
            }}
          />
        </div>

        {/* Minimal language & audio controls */}
        <div className="relative z-20 flex items-center justify-end gap-2 px-5 pt-4">
          <LanguageSelector variant="onGlass" />
          <button
            type="button"
            data-tour-audio-toggle="true"
            onClick={onToggleAudio}
            disabled={audioStatus === 'unavailable'}
            aria-label={
              audioStatus === 'playing'
                ? t.tour.soundMute
                : audioStatus === 'blocked'
                  ? t.tour.soundBlocked
                  : audioStatus === 'unavailable'
                    ? t.tour.soundUnavailable
                    : t.tour.soundEnable
            }
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-white/8 text-[#E5EFF9] transition-colors hover:bg-white/16 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          >
            {audioStatus === 'playing' ? (
              <Volume2 className="h-4 w-4" strokeWidth={2} />
            ) : (
              <VolumeX className="h-4 w-4" strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Warm message reveal -> tagline -> official HDFC Bank logo -> single action */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-7 pb-10 pt-4 text-center">
          {/* 1. Opening closing message */}
          <div
            className="space-y-3 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 1 ? 1 : 0,
              transform: stage >= 1 ? 'translateY(0)' : 'translateY(12px)',
            }}
          >
            <p className="text-[22px] font-bold leading-[1.28] tracking-[-0.02em] text-white">
              {t.tour.closingLine1}
            </p>
            <p className="mx-auto max-w-[320px] text-[14px] leading-[1.6] text-[#E5EFF9]">
              {t.tour.closingLine2}
            </p>
          </div>

          {/* 2. Brand promise line */}
          <div
            className="mt-7 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 2 ? 1 : 0,
              transform: stage >= 2 ? 'translateY(0)' : 'translateY(10px)',
            }}
          >
            <div className="mx-auto mb-3.5 h-[2px] w-10 rounded-full bg-[#ED232A]" aria-hidden="true" />
            <p className="text-[20px] font-semibold tracking-[-0.015em] text-white">
              {t.tour.closingBrandLine}
            </p>
          </div>

          {/* 3. Official HDFC Bank logo & SmartHub Vyapar lockup */}
          <div
            className="mt-8 flex flex-col items-center gap-2.5 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 3 ? 1 : 0,
              transform: stage >= 3 ? 'translateY(0)' : 'translateY(8px)',
            }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-white p-1.5 shadow-[0_6px_18px_rgba(0,18,40,0.28)]">
              <img
                src={HDFC_LOGO_SRC}
                alt="HDFC Bank"
                width={38}
                height={38}
                referrerPolicy="no-referrer"
                className="h-full w-full aspect-square object-contain"
              />
            </div>
            <div className="leading-tight">
              <p className="text-[14px] font-bold tracking-[-0.01em] text-white">
                HDFC Bank SmartHub Vyapar
              </p>
            </div>
          </div>
        </div>

        {/* Single calm final action */}
        <div
          className="relative z-10 px-6 pb-8 pt-2 pb-safe transition-all duration-600 ease-out motion-reduce:transition-none"
          style={{
            opacity: stage >= 4 ? 1 : 0,
            transform: stage >= 4 ? 'translateY(0)' : 'translateY(8px)',
          }}
        >
          <button
            type="button"
            onClick={onComplete}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-white px-5 text-[14.5px] font-semibold text-[#00315F] shadow-[0_6px_18px_rgba(0,18,40,0.22)] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
          >
            <span>{t.tour.closingCta}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}
