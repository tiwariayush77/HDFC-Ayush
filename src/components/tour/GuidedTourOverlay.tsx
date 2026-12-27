import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TOTAL_TOUR_STEPS, type TourStep } from '../../data/tourSteps';
import type { AskVyaparMode } from '../../types/askVyapar';
import { AskVyaparDemoVideoModal } from './AskVyaparDemoVideoModal';
import { TourClosingScreen } from './TourClosingScreen';
import { computeTourLayout, type TourLayoutResult } from './tourPositioning';

export type TourViewMode = 'step' | 'closing';

interface GuidedTourOverlayProps {
  mode: TourViewMode;
  step: TourStep | null;
  stepIndex: number;
  transitionKey: number;
  currentScreenKey: string;
  askMode: AskVyaparMode;
  helpScreen: 'closed' | 'landing' | 'reports' | 'draft' | 'requests';
  closingSheetOpen: boolean;
  isSubOverlayOpen: boolean;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onFinish: () => void;
  onCompleteClosing: () => void;
  onExploreVideoCyberInsurance: () => void;
}

const TOUR_AUDIO_SRC = '/assets/aistudio/hdfc_gitter_9a4aa2db.mp3';
const TOUR_AUDIO_TARGET_VOLUME = 0.1;
const TOUR_AUDIO_FADE_IN_MS = 600;
const TOUR_AUDIO_FADE_OUT_MS = 280;
const TOUR_AUDIO_FADE_STEP_MS = 40;
const TARGET_READY_TIMEOUT_MS = 1200;
const MAX_AUTO_AUDIO_RETRIES = 3;

type TourAudioStatus = 'idle' | 'playing' | 'muted' | 'blocked' | 'unavailable';
type MeasureStatus = 'measuring' | 'ready' | 'fallback';

function measureTopChromeInset(viewportHeight: number): number {
  const candidates = document.querySelectorAll('[data-tour-safe-top]');
  let maxBottom = 0;

  candidates.forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return;
    }
    const r = node.getBoundingClientRect();
    if (r.height <= 0 || r.width <= 0) return;
    if (r.top <= 140 && r.bottom > 0 && r.bottom < viewportHeight * 0.42) {
      maxBottom = Math.max(maxBottom, r.bottom);
    }
  });

  return Math.round(maxBottom);
}

function measureBottomChromeInset(viewportHeight: number): number {
  const candidates = document.querySelectorAll(
    '[data-tour-safe-bottom], nav[aria-label="Primary navigation"]'
  );
  let maxInset = 0;

  candidates.forEach((node) => {
    if (!(node instanceof HTMLElement)) return;
    const style = window.getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return;
    }
    const r = node.getBoundingClientRect();
    if (r.height <= 0 || r.width <= 0) return;
    if (r.bottom >= viewportHeight - 6 && r.top > viewportHeight * 0.5) {
      maxInset = Math.max(maxInset, viewportHeight - r.top);
    }
  });

  return Math.round(maxInset);
}

function isPinnedInFixedOverlay(el: HTMLElement): boolean {
  let node: HTMLElement | null = el;
  while (node && node !== document.body) {
    const pos = window.getComputedStyle(node).position;
    if (pos === 'fixed') return true;
    node = node.parentElement;
  }
  return false;
}

function isTargetClearOfChrome(
  rect: DOMRect,
  viewportHeight: number,
  topInset: number,
  bottomInset: number
): boolean {
  const safeTop = topInset > 0 ? topInset + 8 : 10;
  const safeBottom = viewportHeight - Math.max(10, bottomInset + 8);
  const availableH = Math.max(100, safeBottom - safeTop);
  // If target fits inside the clear viewport band, require BOTH top & bottom visible.
  if (rect.height <= availableH) {
    return rect.top >= safeTop - 2 && rect.bottom <= safeBottom + 2;
  }
  // If target is taller than the clear band, anchor its top cleanly below the sticky header.
  return rect.top >= safeTop - 2 && rect.top <= safeTop + 28;
}

export function GuidedTourOverlay({
  mode,
  step,
  stepIndex,
  transitionKey,
  currentScreenKey,
  askMode,
  helpScreen,
  closingSheetOpen,
  isSubOverlayOpen,
  onBack,
  onNext,
  onSkip,
  onFinish,
  onCompleteClosing,
  onExploreVideoCyberInsurance,
}: GuidedTourOverlayProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const audioUnavailableRef = useRef(false);
  const playInFlightRef = useRef(false);
  const isDisposingRef = useRef(false);
  const pausedForVideoRef = useRef(false);
  const autoRetryCountRef = useRef(0);
  const targetObserverRef = useRef<ResizeObserver | null>(null);
  const observedTargetRef = useRef<HTMLElement | null>(null);
  const scrolledForKeyRef = useRef<string | null>(null);

  const [audioStatus, setAudioStatus] = useState<TourAudioStatus>('idle');
  const [measureStatus, setMeasureStatus] = useState<MeasureStatus>('measuring');
  const [layout, setLayout] = useState<TourLayoutResult | null>(null);

  const isStep4VideoOpen = mode === 'step' && step?.id === 'ask_demo';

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

  const attemptStartAudio = useCallback(
    (source: 'autoplay' | 'gesture' | 'manual') => {
      const audio = audioRef.current;
      if (
        !audio ||
        isDisposingRef.current ||
        userMutedRef.current ||
        audioUnavailableRef.current ||
        pausedForVideoRef.current ||
        playInFlightRef.current
      ) {
        return;
      }

      if (!audio.paused && !audio.ended) {
        setAudioStatus('playing');
        return;
      }

      if (source === 'gesture') {
        if (autoRetryCountRef.current >= MAX_AUTO_AUDIO_RETRIES) {
          return;
        }
        autoRetryCountRef.current += 1;
      }

      audio.loop = true;
      audio.volume = 0;
      playInFlightRef.current = true;

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            playInFlightRef.current = false;
            if (
              isDisposingRef.current ||
              audioUnavailableRef.current ||
              userMutedRef.current ||
              pausedForVideoRef.current ||
              audio.paused
            ) {
              return;
            }
            setAudioStatus('playing');
            fadeAudioTo(audio, TOUR_AUDIO_TARGET_VOLUME, TOUR_AUDIO_FADE_IN_MS);
          })
          .catch(() => {
            playInFlightRef.current = false;
            if (isDisposingRef.current) return;
            if (audioUnavailableRef.current) {
              setAudioStatus('unavailable');
            } else if (!userMutedRef.current && !pausedForVideoRef.current) {
              setAudioStatus('blocked');
            }
          });
      } else {
        playInFlightRef.current = false;
        if (!audio.paused) {
          setAudioStatus('playing');
          fadeAudioTo(audio, TOUR_AUDIO_TARGET_VOLUME, TOUR_AUDIO_FADE_IN_MS);
        } else if (!userMutedRef.current && !pausedForVideoRef.current) {
          setAudioStatus('blocked');
        }
      }
    },
    [fadeAudioTo]
  );

  // Single-instance audio lifecycle tied strictly to tour mount/unmount (includes closing screen)
  useEffect(() => {
    isDisposingRef.current = false;
    userMutedRef.current = false;
    pausedForVideoRef.current = false;
    autoRetryCountRef.current = 0;
    playInFlightRef.current = false;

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
      if (isDisposingRef.current) return;
      clearFadeTimer();
      playInFlightRef.current = false;
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
    };

    const handlePlaying = () => {
      if (isDisposingRef.current || userMutedRef.current || audioUnavailableRef.current) return;
      setAudioStatus('playing');
    };

    const handlePause = () => {
      if (isDisposingRef.current || audioUnavailableRef.current || pausedForVideoRef.current) return;
      if (userMutedRef.current) {
        setAudioStatus('muted');
      } else {
        setAudioStatus('blocked');
      }
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);

    attemptStartAudio('autoplay');

    return () => {
      isDisposingRef.current = true;
      playInFlightRef.current = false;
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      stopAudioImmediately();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [attemptStartAudio, clearFadeTimer, stopAudioImmediately]);

  // Pause tour audio cleanly while Step 4 full-screen walkthrough is open so nothing overlaps
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || isDisposingRef.current || audioUnavailableRef.current) return;

    if (isStep4VideoOpen) {
      pausedForVideoRef.current = true;
      clearFadeTimer();
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    if (pausedForVideoRef.current) {
      pausedForVideoRef.current = false;
      if (!userMutedRef.current) {
        attemptStartAudio('autoplay');
      }
    }
  }, [isStep4VideoOpen, attemptStartAudio, clearFadeTimer]);

  // If browser blocked audible autoplay on launch, resume seamlessly on the first user interaction
  useEffect(() => {
    if (
      audioStatus !== 'blocked' ||
      userMutedRef.current ||
      audioUnavailableRef.current ||
      isStep4VideoOpen
    ) {
      return;
    }

    const handleFirstGesture = (event: Event) => {
      if (
        userMutedRef.current ||
        audioUnavailableRef.current ||
        isDisposingRef.current ||
        pausedForVideoRef.current
      ) {
        return;
      }
      if (event instanceof KeyboardEvent && (event.key === 'Escape' || event.key === 'Tab')) {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest('[data-tour-audio-toggle]') || target.closest('[data-tour-exit]'))
      ) {
        return;
      }
      attemptStartAudio('gesture');
    };

    window.addEventListener('touchend', handleFirstGesture, { passive: true });
    window.addEventListener('pointerup', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('touchend', handleFirstGesture);
      window.removeEventListener('pointerup', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [audioStatus, isStep4VideoOpen, attemptStartAudio]);

  const handleToggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioUnavailableRef.current) {
      setAudioStatus('unavailable');
      return;
    }

    if (audioStatus === 'playing' || !audio.paused) {
      userMutedRef.current = true;
      setAudioStatus('muted');
      fadeAudioTo(audio, 0, TOUR_AUDIO_FADE_OUT_MS, () => {
        if (userMutedRef.current) {
          audio.pause();
        }
      });
      return;
    }

    userMutedRef.current = false;
    autoRetryCountRef.current = 0;
    attemptStartAudio('manual');
  }, [audioStatus, attemptStartAudio, fadeAudioTo]);

  const retryAudioIfBlocked = useCallback(() => {
    if (
      audioStatus === 'blocked' &&
      !userMutedRef.current &&
      !audioUnavailableRef.current &&
      !pausedForVideoRef.current
    ) {
      attemptStartAudio('gesture');
    }
  }, [audioStatus, attemptStartAudio]);

  const handleSkipTour = useCallback(() => {
    stopAudioImmediately();
    onSkip();
  }, [stopAudioImmediately, onSkip]);

  const handleCompleteClosing = useCallback(() => {
    stopAudioImmediately();
    onCompleteClosing();
  }, [stopAudioImmediately, onCompleteClosing]);

  const handleNextStep = useCallback(() => {
    if (!isStep4VideoOpen && measureStatus === 'measuring') return;
    retryAudioIfBlocked();
    onNext();
  }, [isStep4VideoOpen, measureStatus, retryAudioIfBlocked, onNext]);

  const handleFinishStep = useCallback(() => {
    if (measureStatus === 'measuring') return;
    retryAudioIfBlocked();
    onFinish();
  }, [measureStatus, retryAudioIfBlocked, onFinish]);

  const handleBackStep = useCallback(() => {
    if (mode === 'step' && !isStep4VideoOpen && measureStatus === 'measuring') return;
    retryAudioIfBlocked();
    onBack();
  }, [mode, isStep4VideoOpen, measureStatus, retryAudioIfBlocked, onBack]);

  // Dynamic spotlight target follows the live interactive sub-state within each step
  const effectiveSelector = (() => {
    if (!step) return '';
    if (step.id === 'daily_closing' && closingSheetOpen) {
      return '[data-tour="daily-closing-sheet"]';
    }
    if (step.id === 'ask_anything' && askMode === 'full') {
      return '[data-tour="ask-fullscreen-header"]';
    }
    if (step.id === 'support_listening') {
      if (helpScreen === 'draft') {
        return '[data-tour="support-draft-card"]';
      }
      if (askMode === 'half') {
        return '[data-tour="contextual-resolver"]';
      }
      if (askMode === 'full') {
        return '[data-tour="ask-fullscreen-header"]';
      }
    }
    return step.targetSelector;
  })();

  const activeTransitionKey = `${transitionKey}:${mode}:${step?.id ?? 'none'}:${effectiveSelector}`;

  const measureNaturalCardHeight = useCallback((): number => {
    const headerH = headerRef.current?.offsetHeight ?? 40;
    const bodyH = bodyRef.current?.scrollHeight ?? 84;
    const footerH = footerRef.current?.offsetHeight ?? 48;
    return headerH + bodyH + footerH + 8;
  }, []);

  // Measurement-based positioning synced to real DOM target readiness AND sticky header/bottom chrome
  useLayoutEffect(() => {
    if (isSubOverlayOpen || isStep4VideoOpen || mode !== 'step' || !step || !effectiveSelector) {
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let fallbackTimerId: number | null = null;
    let readyConfirmed = false;

    setMeasureStatus('measuring');
    setLayout(null);
    scrolledForKeyRef.current = null;

    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }

    const computeAndCommit = () => {
      if (cancelled) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const topInset = measureTopChromeInset(vh);
      const bottomInset = measureBottomChromeInset(vh);
      const target = document.querySelector(effectiveSelector);
      const naturalCardHeight = measureNaturalCardHeight();
      const cardWidth = panelRef.current?.getBoundingClientRect().width ?? Math.min(406, vw - 20);

      if (!(target instanceof HTMLElement)) {
        if (readyConfirmed) {
          setLayout(
            computeTourLayout({
              targetRect: null,
              cardSize: { width: cardWidth, height: naturalCardHeight },
              viewport: { width: vw, height: vh },
              topInset,
              bottomInset,
              preferredPlacement: step.preferredPlacement ?? 'auto',
            })
          );
          setMeasureStatus('fallback');
        }
        return;
      }

      const rawRect = target.getBoundingClientRect();
      if (rawRect.width <= 0 || rawRect.height <= 0) {
        return;
      }

      if (observedTargetRef.current !== target) {
        targetObserverRef.current?.disconnect();
        if (typeof ResizeObserver !== 'undefined') {
          const ro = new ResizeObserver(() => scheduleMeasure());
          ro.observe(target);
          targetObserverRef.current = ro;
        }
        observedTargetRef.current = target;
      }

      // Precisely scroll non-fixed targets clear of sticky AppHeader + DateSelector
      // so Steps 1 & 2 never clip underneath top chrome or behind the floating tour card.
      if (
        scrolledForKeyRef.current !== activeTransitionKey &&
        !isPinnedInFixedOverlay(target) &&
        !isTargetClearOfChrome(rawRect, vh, topInset, bottomInset)
      ) {
        scrolledForKeyRef.current = activeTransitionKey;
        const safeTop = topInset > 0 ? topInset + 10 : 12;
        const targetScrollTop = Math.max(0, Math.round(window.scrollY + rawRect.top - safeTop));
        window.scrollTo({ top: targetScrollTop, behavior: 'auto' });
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(computeAndCommit);
        return;
      }

      scrolledForKeyRef.current = activeTransitionKey;
      const settledRect = target.getBoundingClientRect();
      if (settledRect.width <= 0 || settledRect.height <= 0) {
        return;
      }

      const nextLayout = computeTourLayout({
        targetRect: {
          top: settledRect.top,
          left: settledRect.left,
          width: settledRect.width,
          height: settledRect.height,
        },
        cardSize: { width: cardWidth, height: naturalCardHeight },
        viewport: { width: vw, height: vh },
        topInset,
        bottomInset,
        preferredPlacement: step.preferredPlacement ?? 'auto',
      });

      if (fallbackTimerId !== null) {
        window.clearTimeout(fallbackTimerId);
        fallbackTimerId = null;
      }

      readyConfirmed = true;
      setLayout(nextLayout);
      setMeasureStatus('ready');
    };

    const scheduleMeasure = () => {
      if (cancelled) return;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(computeAndCommit);
    };

    const mutationObserver =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            scheduleMeasure();
          })
        : null;
    mutationObserver?.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-tour', 'class', 'style'],
    });

    let cardObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      cardObserver = new ResizeObserver(() => scheduleMeasure());
      if (bodyRef.current) cardObserver.observe(bodyRef.current);
      if (panelRef.current) cardObserver.observe(panelRef.current);
    }

    window.addEventListener('scroll', scheduleMeasure, { passive: true, capture: true });
    window.addEventListener('resize', scheduleMeasure);

    fallbackTimerId = window.setTimeout(() => {
      if (cancelled || readyConfirmed) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const topInset = measureTopChromeInset(vh);
      const bottomInset = measureBottomChromeInset(vh);
      const naturalCardHeight = measureNaturalCardHeight();
      setLayout(
        computeTourLayout({
          targetRect: null,
          cardSize: { width: Math.min(406, vw - 20), height: naturalCardHeight },
          viewport: { width: vw, height: vh },
          topInset,
          bottomInset,
          preferredPlacement: step.preferredPlacement ?? 'auto',
        })
      );
      readyConfirmed = true;
      setMeasureStatus('fallback');
    }, TARGET_READY_TIMEOUT_MS);

    scheduleMeasure();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (fallbackTimerId !== null) window.clearTimeout(fallbackTimerId);
      mutationObserver?.disconnect();
      cardObserver?.disconnect();
      targetObserverRef.current?.disconnect();
      observedTargetRef.current = null;
      window.removeEventListener('scroll', scheduleMeasure, { capture: true });
      window.removeEventListener('resize', scheduleMeasure);
    };
  }, [
    mode,
    step,
    activeTransitionKey,
    effectiveSelector,
    currentScreenKey,
    isSubOverlayOpen,
    isStep4VideoOpen,
    measureNaturalCardHeight,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isSubOverlayOpen) return;
      if (event.key === 'Escape') {
        event.stopPropagation();
        if (mode === 'closing') {
          handleCompleteClosing();
        } else {
          handleSkipTour();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [mode, handleCompleteClosing, handleSkipTour, isSubOverlayOpen]);

  if (isSubOverlayOpen) {
    return null;
  }

  // Dedicated warm closing welcome screen
  if (mode === 'closing') {
    return (
      <TourClosingScreen
        audioStatus={audioStatus}
        onToggleAudio={handleToggleAudio}
        onComplete={handleCompleteClosing}
      />
    );
  }

  if (!step) {
    return null;
  }

  // Dedicated full-screen walkthrough modal for Step 4
  if (isStep4VideoOpen) {
    return (
      <AskVyaparDemoVideoModal
        onExploreCyberInsurance={onExploreVideoCyberInsurance}
        onBack={handleBackStep}
        onContinue={handleNextStep}
        onExit={handleSkipTour}
      />
    );
  }

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOTAL_TOUR_STEPS - 1;
  const isReady = measureStatus !== 'measuring';
  const spotlightRect = isReady ? layout?.spotlightRect ?? null : null;

  const fallbackWidth =
    typeof window !== 'undefined' ? Math.min(406, window.innerWidth - 20) : 340;

  const panelInlineStyle: React.CSSProperties = layout
    ? {
        left: `${layout.cardLeft}px`,
        top: `${layout.cardTop}px`,
        width: `${layout.cardWidth}px`,
        maxHeight: `${layout.cardMaxHeight}px`,
      }
    : {
        left: '50%',
        top: '50%',
        width: `${fallbackWidth}px`,
        maxHeight: 'calc(100vh - 24px)',
        transform: 'translate(-50%, -50%)',
        opacity: 0,
      };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="false"
      aria-busy={!isReady}
      aria-label={`Guided tour: ${step.stepNumber} of ${TOTAL_TOUR_STEPS} — ${step.title}`}
    >
      {/* Spotlight synced strictly to measured destination target */}
      {spotlightRect ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[14px] border-2 border-[#1349C5] transition-all duration-150 ease-out"
          style={{
            top: spotlightRect.top,
            left: spotlightRect.left,
            width: spotlightRect.width,
            height: spotlightRect.height,
            boxShadow:
              '0 0 0 9999px rgba(10, 20, 42, 0.14), 0 0 0 3px rgba(19, 73, 197, 0.18)',
          }}
        />
      ) : null}

      {/* Compact warm floating card */}
      <div
        ref={panelRef}
        data-tour-placement={layout?.placement ?? 'measuring'}
        data-tour-ready={isReady ? 'true' : 'false'}
        style={panelInlineStyle}
        className={`pointer-events-auto fixed z-[80] flex flex-col transition-opacity duration-150 ${
          isReady ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="flex max-h-full min-h-0 flex-col overflow-hidden rounded-[16px] border border-[#2C6BA8]/65 bg-gradient-to-br from-[#00315F] to-[#004C8F] text-white shadow-[0_16px_40px_rgba(0,25,52,0.44),0_2px_8px_rgba(0,49,95,0.3)]">
          {/* Restrained HDFC red top accent bar */}
          <div className="h-[3px] w-full shrink-0 bg-[#ED232A]" aria-hidden="true" />

          {/* Header: step counter, progress dots, audio toggle, close */}
          <div
            ref={headerRef}
            className="flex shrink-0 items-center justify-between gap-2 px-3.5 pt-2.5 pb-1.5"
          >
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-white tabular-nums">
                {step.stepNumber} of {TOTAL_TOUR_STEPS}
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: TOTAL_TOUR_STEPS }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-150 ${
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

            <div className="flex items-center gap-1">
              {audioStatus === 'blocked' ? (
                <button
                  type="button"
                  data-tour-audio-toggle="true"
                  onClick={handleToggleAudio}
                  aria-label="Sound paused by browser — tap to enable tour sound"
                  title="Sound paused by browser — tap to enable"
                  className="inline-flex h-6 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <VolumeX className="h-3 w-3" strokeWidth={2.2} />
                  <span>Sound</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-tour-audio-toggle="true"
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
                data-tour-exit="true"
                onClick={handleSkipTour}
                aria-label="Exit guided tour"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#E5EFF9] transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Minimal body: short title + warm concise copy */}
          <div
            ref={bodyRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 pb-2.5"
          >
            <h3 className="text-[14.5px] font-bold leading-snug tracking-[-0.01em] text-white">
              {step.title}
            </h3>
            <p className="mt-1 text-[12.5px] font-medium leading-[1.45] text-[#E5EFF9]">
              {step.body}
            </p>
          </div>

          {/* Sticky footer controls */}
          <div
            ref={footerRef}
            className="flex shrink-0 items-center justify-between gap-2 border-t border-white/15 px-3.5 py-2.5"
          >
            <button
              type="button"
              data-tour-exit="true"
              onClick={handleSkipTour}
              className="rounded-md px-1.5 py-1 text-[12px] font-semibold text-[#E5EFF9] transition-colors hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              Skip Tour
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleBackStep}
                disabled={isFirst || !isReady}
                className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-white/30 bg-white/10 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/18 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                <span>Back</span>
              </button>

              {isLast ? (
                <button
                  type="button"
                  onClick={handleFinishStep}
                  disabled={!isReady}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Finish</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={!isReady}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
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
  );
}
