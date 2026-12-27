import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { SupportDraftCaseId } from '../help/SupportDraftView';
import { TOTAL_TOUR_STEPS, type TourStep } from '../../data/tourSteps';
import type { AskVyaparMode } from '../../types/askVyapar';

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourOverlayProps {
  step: TourStep;
  stepIndex: number;
  currentScreenKey: string;
  hasBottomNav: boolean;
  askMode: AskVyaparMode;
  draftCaseId: SupportDraftCaseId;
  closingSheetOpen: boolean;
  isSubOverlayOpen: boolean;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onFinish: () => void;
  onToggleClosingSummary: () => void;
  onSetAskMode: (mode: AskVyaparMode) => void;
  onSelectDraftCase: (caseId: SupportDraftCaseId) => void;
  isFirstVisitWelcome?: boolean;
}

const SPOTLIGHT_PADDING = 5;
const PANEL_GAP = 10;
const TOUR_AUDIO_SRC = '/assets/aistudio/hdfc_gitter_9a4aa2db.mp3';
const TOUR_AUDIO_TARGET_VOLUME = 0.1;
const TOUR_AUDIO_FADE_IN_MS = 600;
const TOUR_AUDIO_FADE_OUT_MS = 280;
const TOUR_AUDIO_FADE_STEP_MS = 40;

type TourAudioStatus = 'idle' | 'playing' | 'muted' | 'blocked' | 'unavailable';

export function GuidedTourOverlay({
  step,
  stepIndex,
  currentScreenKey,
  hasBottomNav,
  askMode,
  draftCaseId,
  closingSheetOpen,
  isSubOverlayOpen,
  onBack,
  onNext,
  onSkip,
  onFinish,
  onToggleClosingSummary,
  onSetAskMode,
  onSelectDraftCase,
  isFirstVisitWelcome = false,
}: GuidedTourOverlayProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const audioUnavailableRef = useRef(false);
  const [audioStatus, setAudioStatus] = useState<TourAudioStatus>('idle');
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [placement, setPlacement] = useState<'top' | 'bottom'>('bottom');

  const clearFadeTimer = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const fadeAudioTo = useCallback(
    (audio: HTMLAudioElement, targetVolume: number, durationMs: number, onDone?: () => void) => {
      clearFadeTimer();
      const startVolume = audio.volume;
      const steps = Math.max(1, Math.round(durationMs / TOUR_AUDIO_FADE_STEP_MS));
      let currentStep = 0;

      fadeTimerRef.current = window.setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / steps);
        const nextVolume = startVolume + (targetVolume - startVolume) * progress;
        audio.volume = Math.max(0, Math.min(1, nextVolume));

        if (progress >= 1) {
          clearFadeTimer();
          onDone?.();
        }
      }, TOUR_AUDIO_FADE_STEP_MS);
    },
    [clearFadeTimer]
  );

  const stopAudioImmediately = useCallback(() => {
    clearFadeTimer();
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors if audio metadata was never loaded
    }
  }, [clearFadeTimer]);

  const attemptStartAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || userMutedRef.current || audioUnavailableRef.current) return;

    audio.loop = true;
    audio.volume = 0;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (audioUnavailableRef.current || userMutedRef.current || audio.paused) {
            return;
          }
          setAudioStatus('playing');
          fadeAudioTo(audio, TOUR_AUDIO_TARGET_VOLUME, TOUR_AUDIO_FADE_IN_MS);
        })
        .catch(() => {
          if (audioUnavailableRef.current) {
            setAudioStatus('unavailable');
          } else if (!userMutedRef.current) {
            setAudioStatus('blocked');
          }
        });
    } else if (!audio.paused) {
      setAudioStatus('playing');
      fadeAudioTo(audio, TOUR_AUDIO_TARGET_VOLUME, TOUR_AUDIO_FADE_IN_MS);
    }
  }, [fadeAudioTo]);

  // Single-instance audio lifecycle tied strictly to tour mount/unmount
  useEffect(() => {
    if (typeof Audio === 'undefined') {
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
      return;
    }

    const audio = new Audio(TOUR_AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;
    audioUnavailableRef.current = false;

    const handleError = () => {
      clearFadeTimer();
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
    };

    const handlePause = () => {
      if (userMutedRef.current) {
        setAudioStatus('muted');
      }
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('pause', handlePause);

    attemptStartAudio();

    return () => {
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('pause', handlePause);
      stopAudioImmediately();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [attemptStartAudio, clearFadeTimer, stopAudioImmediately]);

  const handleToggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioUnavailableRef.current) {
      setAudioStatus('unavailable');
      return;
    }

    if (audioStatus === 'playing') {
      userMutedRef.current = true;
      setAudioStatus('muted');
      fadeAudioTo(audio, 0, TOUR_AUDIO_FADE_OUT_MS, () => {
        audio.pause();
      });
      return;
    }

    userMutedRef.current = false;
    attemptStartAudio();
  }, [audioStatus, attemptStartAudio, fadeAudioTo]);

  const retryAudioIfBlocked = useCallback(() => {
    if (audioStatus === 'blocked' && !userMutedRef.current && !audioUnavailableRef.current) {
      attemptStartAudio();
    }
  }, [audioStatus, attemptStartAudio]);

  const handleSkipTour = useCallback(() => {
    stopAudioImmediately();
    onSkip();
  }, [stopAudioImmediately, onSkip]);

  const handleFinishTour = useCallback(() => {
    stopAudioImmediately();
    onFinish();
  }, [stopAudioImmediately, onFinish]);

  const handleNextStep = useCallback(() => {
    retryAudioIfBlocked();
    onNext();
  }, [retryAudioIfBlocked, onNext]);

  const handleBackStep = useCallback(() => {
    retryAudioIfBlocked();
    onBack();
  }, [retryAudioIfBlocked, onBack]);

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOTAL_TOUR_STEPS - 1;

  const effectiveSelector =
    step.id === 'daily_closing' && closingSheetOpen
      ? '[data-tour="daily-closing-sheet"]'
      : step.id === 'ask_vyapar' && askMode === 'full'
        ? '[data-tour="ask-fullscreen-header"]'
        : step.targetSelector;

  const isSheetStep =
    (step.id === 'daily_closing' && closingSheetOpen) ||
    step.id === 'ask_vyapar' ||
    step.id === 'connected_context';

  // Auto-scroll target cleanly into view before spotlight & placement calculation
  useEffect(() => {
    if (isSubOverlayOpen || isSheetStep) return;
    const target = document.querySelector(effectiveSelector);
    if (!(target instanceof HTMLElement)) return;
    const block: ScrollLogicalPosition =
      step.id === 'support_handoff' || step.id === 'contextual_recommendations'
        ? 'start'
        : 'center';
    target.scrollIntoView({ behavior: 'auto', block });
  }, [step.id, effectiveSelector, isSubOverlayOpen, isSheetStep, draftCaseId]);

  useLayoutEffect(() => {
    if (isSubOverlayOpen) return;
    let rafId = 0;

    const measure = () => {
      const target = document.querySelector(effectiveSelector);
      const panelHeight = panelRef.current?.getBoundingClientRect().height ?? 168;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const bottomSafe =
        step.id === 'support_handoff' ? 84 : hasBottomNav ? 72 : 12;

      if (!(target instanceof HTMLElement)) {
        setRect(null);
        setPlacement(step.preferredPlacement === 'top' ? 'top' : 'bottom');
        return;
      }

      const r = target.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setRect(null);
        return;
      }

      const top = Math.max(4, r.top - SPOTLIGHT_PADDING);
      const left = Math.max(4, r.left - SPOTLIGHT_PADDING);
      const right = Math.min(vw - 4, r.right + SPOTLIGHT_PADDING);
      const bottom = Math.min(vh - 4, r.bottom + SPOTLIGHT_PADDING);

      setRect({
        top,
        left,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
      });

      if (step.id === 'ask_vyapar' && askMode === 'full') {
        setPlacement('bottom');
        return;
      }
      if (isSheetStep) {
        setPlacement('top');
        return;
      }
      if (step.id === 'support_handoff') {
        setPlacement('bottom');
        return;
      }

      const spaceAbove = r.top - 10;
      const spaceBelow = vh - r.bottom - bottomSafe;
      const needed = panelHeight + PANEL_GAP;

      if (step.preferredPlacement === 'top' && spaceAbove >= needed) {
        setPlacement('top');
      } else if (step.preferredPlacement === 'bottom' && spaceBelow >= needed) {
        setPlacement('bottom');
      } else if (spaceBelow >= needed) {
        setPlacement('bottom');
      } else if (spaceAbove >= needed) {
        setPlacement('top');
      } else {
        setPlacement(spaceBelow >= spaceAbove ? 'bottom' : 'top');
      }
    };

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    measure();
    const timer1 = window.setTimeout(measure, 120);
    const timer2 = window.setTimeout(measure, 340);

    window.addEventListener('scroll', scheduleMeasure, { passive: true, capture: true });
    window.addEventListener('resize', scheduleMeasure);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.removeEventListener('scroll', scheduleMeasure, { capture: true });
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [
    step.id,
    effectiveSelector,
    step.preferredPlacement,
    currentScreenKey,
    askMode,
    draftCaseId,
    closingSheetOpen,
    hasBottomNav,
    isSheetStep,
    isSubOverlayOpen,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSubOverlayOpen) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        handleSkipTour();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [handleSkipTour, isSubOverlayOpen]);

  if (isSubOverlayOpen) {
    return null;
  }

  const bottomOffsetClass =
    step.id === 'support_handoff'
      ? 'bottom-[82px]'
      : hasBottomNav
        ? 'bottom-[70px] sm:bottom-[74px]'
        : 'bottom-3';

  const mobilePosClass = placement === 'top' ? 'top-2.5' : bottomOffsetClass;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="false"
      aria-label={`Guided tour: ${step.stepNumber} of ${TOTAL_TOUR_STEPS} — ${step.title}`}
    >
      {/* Existing spotlight/highlight border with light non-obstructing dimming */}
      {rect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[14px] border-2 border-[#1349C5] transition-all duration-200 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow: isSheetStep
              ? '0 0 0 3px rgba(19, 73, 197, 0.2)'
              : '0 0 0 9999px rgba(10, 20, 42, 0.14), 0 0 0 3px rgba(19, 73, 197, 0.18)',
          }}
        />
      ) : null}

      {/* Single floating explanation card — docked to right side on desktop so centered app column stays completely clear */}
      <div
        ref={panelRef}
        className={`pointer-events-auto fixed inset-x-3 z-[80] mx-auto w-auto max-w-[406px] transition-all duration-200 lg:inset-x-auto lg:bottom-auto lg:right-5 lg:top-20 lg:mx-0 lg:w-[316px] ${mobilePosClass}`}
      >
        <div className="overflow-hidden rounded-[16px] border border-[#2C6BA8]/65 bg-gradient-to-br from-[#00315F] to-[#004C8F] text-white shadow-[0_16px_40px_rgba(0,25,52,0.44),0_2px_8px_rgba(0,49,95,0.3)]">
          {/* Restrained HDFC red top accent bar */}
          <div className="h-[3px] w-full bg-[#ED232A]" aria-hidden="true" />

          <div className="max-h-[46vh] overflow-y-auto px-3.5 py-2.5 lg:max-h-[calc(100vh-114px)] sm:px-4 sm:py-3">
            {/* Header row: progress + audio toggle + close */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center rounded-full border border-white/22 bg-white/12 px-2.5 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                  {step.stepNumber} of {TOTAL_TOUR_STEPS}
                </span>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: TOTAL_TOUR_STEPS }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === stepIndex
                          ? 'w-3.5 bg-[#ED232A]'
                          : idx < stepIndex
                            ? 'w-1.5 bg-[#E5EFF9]/80'
                            : 'w-1.5 bg-white/28'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {audioStatus === 'blocked' ? (
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    aria-label="Tap to enable tour sound"
                    title="Tap to enable tour sound"
                    className="inline-flex h-6 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <VolumeX className="h-3 w-3" strokeWidth={2.2} />
                    <span>Sound</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    disabled={audioStatus === 'unavailable'}
                    aria-label={
                      audioStatus === 'playing'
                        ? 'Mute tour sound'
                        : audioStatus === 'unavailable'
                          ? 'Tour sound unavailable'
                          : 'Enable tour sound'
                    }
                    title={
                      audioStatus === 'playing'
                        ? 'Sound on — tap to mute'
                        : audioStatus === 'unavailable'
                          ? 'Tour audio file unavailable (public/assets/aistudio/hdfc_gitter_9a4aa2db.mp3)'
                          : 'Sound off — tap to enable'
                    }
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#E5EFF9] transition-colors hover:bg-white/14 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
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
                  onClick={handleSkipTour}
                  aria-label="Exit guided tour"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#E5EFF9] transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {isFirstVisitWelcome && isFirst && (
              <div className="mt-2.5 rounded-[10px] border border-white/16 bg-[#00254A]/65 px-3 py-2">
                <p className="text-[12.5px] font-bold leading-snug text-white">
                  Welcome to SmartHub Vyapar
                </p>
                <p className="mt-0.5 text-[11.5px] leading-[1.4] text-[#E5EFF9]">
                  Your business overview, payments, settlements and support — all in one place. Take a quick tour to explore how SmartHub Vyapar helps you manage your business.
                </p>
              </div>
            )}

            {/* Title & concise merchant-centred copy */}
            <h3 className="mt-2 text-[14.5px] font-bold leading-snug tracking-[-0.01em] text-white">
              {step.title}
            </h3>
            <p className="mt-0.5 text-[12.5px] font-medium leading-[1.42] text-[#E5EFF9]">
              {step.body}
            </p>

            {step.safeguardNote && (
              <p className="mt-1 text-[11px] font-medium leading-snug text-[#E5EFF9]/85">
                {step.safeguardNote}
              </p>
            )}

            {/* Contextual controls tied to the live underlying app screen */}
            {step.id === 'daily_closing' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    retryAudioIfBlocked();
                    onToggleClosingSummary();
                  }}
                  className={`inline-flex h-7 items-center rounded-[7px] border px-2.5 text-[11.5px] font-semibold transition-colors ${
                    closingSheetOpen
                      ? 'border-white/85 bg-white text-[#00315F]'
                      : 'border-white/28 bg-white/10 text-white hover:bg-white/18'
                  }`}
                >
                  {closingSheetOpen ? 'Hide closing summary' : 'Show closing summary'}
                </button>
              </div>
            )}

            {step.id === 'ask_vyapar' && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    retryAudioIfBlocked();
                    onSetAskMode(askMode === 'full' ? 'half' : 'full');
                  }}
                  className="inline-flex h-7 items-center gap-1 rounded-[7px] border border-white/28 bg-white/10 px-2.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-white/18"
                >
                  {askMode === 'full' ? (
                    <>
                      <Minimize2 className="h-3 w-3" strokeWidth={2} />
                      <span>Back to half-sheet</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3 w-3" strokeWidth={2} />
                      <span>Expand full screen</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {step.id === 'contextual_resolver' && (
              <p className="mt-1.5 text-[11px] font-medium leading-snug text-[#E5EFF9]/85">
                Exit the tour anytime to tap this button and check the payment status in Ask Vyapar.
              </p>
            )}

            {step.id === 'support_handoff' && (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'case_a', label: 'UPI inquiry' },
                      { id: 'case_b', label: 'Settlement inquiry' },
                    ] as const
                  ).map((item) => {
                    const active = draftCaseId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          retryAudioIfBlocked();
                          onSelectDraftCase(item.id);
                        }}
                        className={`inline-flex h-7 items-center rounded-[7px] border px-2.5 text-[11.5px] font-semibold transition-colors ${
                          active
                            ? 'border-white/85 bg-white text-[#00315F]'
                            : 'border-white/28 bg-white/10 text-white hover:bg-white/18'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[11px] font-medium text-[#E5EFF9]/85">
                  Not sent to bank
                </span>
              </div>
            )}

            {step.id === 'connected_context' && (
              <p className="mt-1.5 text-[11px] font-medium leading-snug text-[#E5EFF9]/85">
                Preview supplier bills or ledger exports alongside your closing view — separate from bank totals.
              </p>
            )}

            {/* Existing controls: Skip Tour · Back · Next / Finish */}
            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/15 pt-2">
              <button
                type="button"
                onClick={handleSkipTour}
                className="rounded-md px-1.5 py-1 text-[12px] font-semibold text-[#E5EFF9] transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                Skip Tour
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleBackStep}
                  disabled={isFirst}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-white/30 bg-white/10 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/18 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                  <span>Back</span>
                </button>

                {isLast ? (
                  <button
                    type="button"
                    onClick={handleFinishTour}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                    <span>Finish</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
                  >
                    <span>Next</span>
                    <ArrowRight className="h-3 w-3" strokeWidth={2} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
