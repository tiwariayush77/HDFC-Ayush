import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { HDFC_LOGO_SRC } from '../../types/shell';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageSelector } from '../shell/LanguageSelector';

interface TourOpeningScreenProps {
  /** Fired exactly once when the ~3s launch sequence completes or Skip Intro is clicked */
  onComplete: () => void;
}

const WELCOME_AUTO_ADVANCE_MS = 3200;

/**
 * Independent application-startup welcome screen rendered on a fresh launch
 * before the normal SmartHub Vyapar experience and before Step 1 of the guided tour.
 * Shows only the approved minimal brand copy, respects prefers-reduced-motion,
 * cleans up all timers on exit, and guarantees onComplete fires at most once.
 */
export function TourOpeningScreen({ onComplete }: TourOpeningScreenProps) {
  const { t } = useLanguage();
  const [stage, setStage] = useState(0);
  const timersRef = useRef<number[]>([]);
  const hasCompletedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const clearPendingTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const triggerCompleteOnce = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    clearPendingTimers();
    onCompleteRef.current();
  }, [clearPendingTimers]);

  // Lock background scrolling while the startup welcome screen is visible
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Subtle staged reveal + ~3.2s auto-transition into Step 1 (respects reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    if (prefersReduced) {
      setStage(3);
      const advanceTimer = window.setTimeout(triggerCompleteOnce, WELCOME_AUTO_ADVANCE_MS);
      timersRef.current = [advanceTimer];
      return clearPendingTimers;
    }

    const t1 = window.setTimeout(() => setStage(1), 60);
    const t2 = window.setTimeout(() => setStage(2), 480);
    const t3 = window.setTimeout(() => setStage(3), 1020);
    const advanceTimer = window.setTimeout(triggerCompleteOnce, WELCOME_AUTO_ADVANCE_MS);
    timersRef.current = [t1, t2, t3, advanceTimer];

    return clearPendingTimers;
  }, [triggerCompleteOnce, clearPendingTimers]);

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-[#001F3F]"
      role="dialog"
      aria-modal="true"
      aria-label={t.tour.welcomeHeading}
    >
      <div className="relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-gradient-to-b from-[#002850] via-[#00315F] to-[#004C8F] text-white sm:h-auto sm:min-h-[600px] sm:rounded-[24px] sm:border sm:border-white/16 sm:shadow-[0_24px_64px_rgba(0,18,42,0.55)]">
        {/* Restrained HDFC red top accent bar */}
        <div className="h-[4px] w-full shrink-0 bg-[#ED232A]" aria-hidden="true" />

        {/* Language switcher on opening screen */}
        <div className="relative z-20 flex items-center justify-end px-5 pt-4">
          <LanguageSelector variant="onGlass" />
        </div>

        {/* Subtle blue & red ambient graphic accents — calm, never flashy */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div
            className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#1C64B3]/26 blur-3xl transition-transform duration-[2600ms] ease-out motion-reduce:transition-none"
            style={{
              transform:
                stage >= 1
                  ? 'translate(0px, 10px) scale(1.06)'
                  : 'translate(14px, -8px) scale(0.94)',
            }}
          />
          <div
            className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#00509E]/34 blur-3xl transition-transform duration-[2800ms] ease-out motion-reduce:transition-none"
            style={{
              transform:
                stage >= 1
                  ? 'translate(8px, -8px) scale(1.05)'
                  : 'translate(-10px, 8px) scale(0.95)',
            }}
          />
          <div
            className="absolute top-28 left-0 h-[2px] w-24 bg-gradient-to-r from-[#5FA0E6]/65 to-transparent transition-all duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 1 ? 1 : 0,
              transform: stage >= 1 ? 'translateX(0)' : 'translateX(-20px)',
            }}
          />
          <div
            className="absolute bottom-28 right-0 h-[2px] w-28 bg-gradient-to-l from-[#ED232A]/70 to-transparent transition-all duration-[1400ms] ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 2 ? 1 : 0,
              transform: stage >= 2 ? 'translateX(0)' : 'translateX(22px)',
            }}
          />
        </div>

        {/* Generous whitespace centerpiece — strictly the 4 approved lines */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-8 py-12 text-center">
          {/* 1. Official HDFC Bank logo + lockup */}
          <div
            className="flex flex-col items-center gap-3.5 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 1 ? 1 : 0,
              transform: stage >= 1 ? 'translateY(0) scale(1)' : 'translateY(10px) scale(0.96)',
            }}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-[14px] bg-white p-2 shadow-[0_8px_24px_rgba(0,18,40,0.32)]">
              <img
                src={HDFC_LOGO_SRC}
                alt="HDFC Bank"
                width={42}
                height={42}
                referrerPolicy="no-referrer"
                className="h-full w-full aspect-square object-contain"
              />
            </div>
            <p className="text-[12.5px] font-semibold tracking-[0.03em] text-[#D7E7F8]">
              {t.tour.welcomeLockup}
            </p>
          </div>

          {/* 2. Prominent welcome title + short elegant supporting line */}
          <div
            className="mt-9 space-y-3.5 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 2 ? 1 : 0,
              transform: stage >= 2 ? 'translateY(0)' : 'translateY(12px)',
            }}
          >
            <h1 className="text-[27px] font-bold leading-[1.2] tracking-[-0.025em] text-white sm:text-[28px]">
              {t.tour.welcomeHeading}
            </h1>
            <p className="mx-auto max-w-[270px] text-[15px] font-normal leading-[1.55] text-[#E5EFF9]">
              {t.tour.welcomePromise}
            </p>
          </div>

          {/* 3. Final brand moment */}
          <div
            className="mt-9 transition-all duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: stage >= 3 ? 1 : 0,
              transform: stage >= 3 ? 'translateY(0)' : 'translateY(10px)',
            }}
          >
            <div
              className="mx-auto mb-4 h-[2px] w-10 rounded-full bg-[#ED232A]"
              aria-hidden="true"
            />
            <p className="text-[18px] font-semibold tracking-[-0.015em] text-white">
              {t.tour.welcomeBrandLine}
            </p>
          </div>
        </div>

        {/* Footer: understated progress bar + Skip Intro (advances directly to Step 1) */}
        <div
          className="relative z-10 flex flex-col items-center gap-3.5 px-6 pb-8 pt-2 pb-safe transition-opacity duration-500 ease-out motion-reduce:transition-none"
          style={{
            opacity: stage >= 1 ? 1 : 0,
          }}
        >
          <div
            className="h-[2px] w-28 overflow-hidden rounded-full bg-white/18 motion-reduce:hidden"
            aria-hidden="true"
          >
            <div
              className="h-full origin-left rounded-full bg-white/75"
              style={{
                animation: `introProgress ${WELCOME_AUTO_ADVANCE_MS}ms linear forwards`,
              }}
            />
          </div>

          <button
            type="button"
            onClick={triggerCompleteOnce}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-white/24 bg-white/10 px-4 text-[12.5px] font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75"
          >
            <span>{t.tour.skipIntro}</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </div>
  );
}
