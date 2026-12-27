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
import type { TourAudioStatus } from '../../hooks/useTourAudio';
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';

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
  audioStatus: TourAudioStatus;
  onToggleAudio: () => void;
  onRetryAudioIfBlocked: () => void;
  onStopAudio: () => void;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  onFinish: () => void;
  onCompleteClosing: () => void;
  onExploreVideoCyberInsurance: () => void;
}

const TARGET_READY_TIMEOUT_MS = 1200;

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
    '[data-tour-safe-bottom], nav[aria-label]'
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
  audioStatus,
  onToggleAudio,
  onRetryAudioIfBlocked,
  onStopAudio,
  onBack,
  onNext,
  onSkip,
  onFinish,
  onCompleteClosing,
  onExploreVideoCyberInsurance,
}: GuidedTourOverlayProps) {
  const { t } = useLanguage();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const targetObserverRef = useRef<ResizeObserver | null>(null);
  const observedTargetRef = useRef<HTMLElement | null>(null);
  const scrolledForKeyRef = useRef<string | null>(null);

  const [measureStatus, setMeasureStatus] = useState<MeasureStatus>('measuring');
  const [layout, setLayout] = useState<TourLayoutResult | null>(null);

  const isStep4VideoOpen = mode === 'step' && step?.id === 'ask_demo';

  const handleToggleAudio = useCallback(() => {
    onToggleAudio();
  }, [onToggleAudio]);

  const handleSkipTour = useCallback(() => {
    onStopAudio();
    onSkip();
  }, [onStopAudio, onSkip]);

  const handleCompleteClosing = useCallback(() => {
    onStopAudio();
    onCompleteClosing();
  }, [onStopAudio, onCompleteClosing]);

  const handleNextStep = useCallback(() => {
    if (!isStep4VideoOpen && measureStatus === 'measuring') return;
    onRetryAudioIfBlocked();
    onNext();
  }, [isStep4VideoOpen, measureStatus, onRetryAudioIfBlocked, onNext]);

  const handleFinishStep = useCallback(() => {
    if (measureStatus === 'measuring') return;
    onRetryAudioIfBlocked();
    onFinish();
  }, [measureStatus, onRetryAudioIfBlocked, onFinish]);

  const handleBackStep = useCallback(() => {
    if (mode === 'step' && !isStep4VideoOpen && measureStatus === 'measuring') return;
    onRetryAudioIfBlocked();
    onBack();
  }, [mode, isStep4VideoOpen, measureStatus, onRetryAudioIfBlocked, onBack]);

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

  const localizedStep = t.tour.steps[step.id];
  const stepCounterLabel = formatTemplate(t.tour.stepOf, {
    step: step.stepNumber,
    total: TOTAL_TOUR_STEPS,
  });

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="false"
      aria-busy={!isReady}
      aria-label={`${stepCounterLabel} — ${localizedStep.title}`}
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
                {stepCounterLabel}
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
                  aria-label={t.tour.soundBlocked}
                  title={t.tour.soundEnable}
                  className="inline-flex h-6 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2 text-[10.5px] font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <VolumeX className="h-3 w-3" strokeWidth={2.2} />
                  <span>{t.tour.soundBlocked}</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-tour-audio-toggle="true"
                  onClick={handleToggleAudio}
                  disabled={audioStatus === 'unavailable'}
                  aria-label={
                    audioStatus === 'playing'
                      ? t.tour.soundMute
                      : audioStatus === 'unavailable'
                        ? t.tour.soundUnavailable
                        : t.tour.soundEnable
                  }
                  title={
                    audioStatus === 'playing'
                      ? t.tour.soundMute
                      : audioStatus === 'unavailable'
                        ? t.tour.soundUnavailable
                        : t.tour.soundEnable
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
                aria-label={t.tour.exitTourAria}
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
              {localizedStep.title}
            </h3>
            <p className="mt-1 text-[12.5px] font-medium leading-[1.45] text-[#E5EFF9]">
              {localizedStep.body}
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
              {t.tour.skipTour}
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleBackStep}
                disabled={isFirst || !isReady}
                className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-white/30 bg-white/10 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/18 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>

              {isLast ? (
                <button
                  type="button"
                  onClick={handleFinishStep}
                  disabled={!isReady}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>{t.common.finish}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNextStep}
                  disabled={!isReady}
                  className="inline-flex h-8 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-[#004C8F]"
                >
                  <span>{t.common.next}</span>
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
