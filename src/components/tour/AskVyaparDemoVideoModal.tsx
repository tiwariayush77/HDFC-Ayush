import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TOTAL_TOUR_STEPS } from '../../data/tourSteps';
import { HDFC_LOGO_SRC } from '../../types/shell';

interface AskVyaparDemoVideoModalProps {
  /** Opens existing approved Cyber Insurance detail sheet when merchant taps Explore */
  onExploreCyberInsurance: () => void;
  /** Returns cleanly to Step 3 */
  onBack: () => void;
  /** Proceeds cleanly to Step 5 */
  onContinue: () => void;
  /** Exits guided tour and restores pre-tour state */
  onExit: () => void;
}

type SceneId = 1 | 2 | 3 | 4;
type NarrationStatus = 'idle' | 'playing' | 'paused' | 'muted' | 'blocked' | 'unavailable';

interface DemoSceneSpec {
  id: SceneId;
  label: string;
  startMs: number;
  endMs: number;
  audioSrc: string;
}

const DEMO_QUESTION = 'How can I protect my business from online payment fraud?';
const DEMO_AI_UNDERSTANDING =
  "That's a sensible thing to check when your business accepts regular online payments.";
const DEMO_AI_RESPONSE =
  "Based on what you've shared, I can also show you a protection option that may be relevant to your business. Would you like to explore it?";

// Calm, unhurried scene timings calibrated to natural Indian English voiceover lengths
const DEMO_SCENES: readonly DemoSceneSpec[] = [
  {
    id: 1,
    label: 'A question comes up',
    startMs: 0,
    endMs: 8000,
    audioSrc: '/audio/step4_scene1.mp3',
  },
  {
    id: 2,
    label: 'Vyapar understands',
    startMs: 8000,
    endMs: 16000,
    audioSrc: '/audio/step4_scene2.mp3',
  },
  {
    id: 3,
    label: 'Relevant help in context',
    startMs: 16000,
    endMs: 25000,
    audioSrc: '/audio/step4_scene3.mp3',
  },
  {
    id: 4,
    label: 'Always here to help',
    startMs: 25000,
    endMs: 30000,
    audioSrc: '/audio/step4_scene4.mp3',
  },
];

const TOTAL_DURATION_MS = 30000;
const MAX_AUTO_RETRY = 2;

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getSceneForElapsed(ms: number): DemoSceneSpec {
  for (let i = DEMO_SCENES.length - 1; i >= 0; i -= 1) {
    if (ms >= DEMO_SCENES[i].startMs) return DEMO_SCENES[i];
  }
  return DEMO_SCENES[0];
}

/**
 * Controlled full-screen in-app walkthrough for Step 4 with synchronised
 * Indian English voiceover narration, Pause/Play, Replay, scene jump controls,
 * and honest browser autoplay handling.
 * Isolated from real Ask Vyapar chat history and recommendation counters.
 */
export function AskVyaparDemoVideoModal({
  onExploreCyberInsurance,
  onBack,
  onContinue,
  onExit,
}: AskVyaparDemoVideoModalProps) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [narrationStatus, setNarrationStatus] = useState<NarrationStatus>('idle');
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const prefersReducedRef = useRef(false);

  // Single-instance narration audio refs
  const narrationRef = useRef<HTMLAudioElement | null>(null);
  const loadedSceneRef = useRef<SceneId | null>(null);
  const sceneAudioEndedRef = useRef<SceneId | null>(null);
  const userMutedRef = useRef(false);
  const unavailableRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const isDisposingRef = useRef(false);
  const playInFlightRef = useRef(false);
  const retryCountRef = useRef(0);

  const activeSceneSpec = getSceneForElapsed(elapsedMs);
  const scene = activeSceneSpec.id;
  const progress = Math.max(0, Math.min(1, elapsedMs / TOTAL_DURATION_MS));
  const isCompleted = progress >= 1;

  // Respect prefers-reduced-motion: start paused with full question visible
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    prefersReducedRef.current = reduced;
    if (reduced) {
      setIsPlaying(false);
      setNarrationStatus('paused');
    }
  }, []);

  // Track visualViewport height for safe mobile presentation without clipping
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => setViewportHeight(Math.round(vv.height));
    sync();
    vv.addEventListener('resize', sync);
    return () => vv.removeEventListener('resize', sync);
  }, []);

  // Create and tear down single narration HTMLAudioElement cleanly on mount/unmount
  useEffect(() => {
    isDisposingRef.current = false;
    userMutedRef.current = false;
    unavailableRef.current = false;
    autoplayBlockedRef.current = false;
    playInFlightRef.current = false;
    retryCountRef.current = 0;
    loadedSceneRef.current = null;
    sceneAudioEndedRef.current = null;

    if (typeof Audio === 'undefined') {
      unavailableRef.current = true;
      setNarrationStatus('unavailable');
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = 1;
    narrationRef.current = audio;

    const handleEnded = () => {
      if (isDisposingRef.current) return;
      sceneAudioEndedRef.current = loadedSceneRef.current;
    };

    const handlePlaying = () => {
      if (isDisposingRef.current || userMutedRef.current || unavailableRef.current) return;
      setNarrationStatus('playing');
    };

    const handleError = () => {
      if (isDisposingRef.current) return;
      playInFlightRef.current = false;
      unavailableRef.current = true;
      setNarrationStatus('unavailable');
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('error', handleError);

    return () => {
      isDisposingRef.current = true;
      playInFlightRef.current = false;
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      narrationRef.current = null;
    };
  }, []);

  const stopNarration = useCallback(() => {
    const audio = narrationRef.current;
    if (!audio) return;
    playInFlightRef.current = false;
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }
  }, []);

  const playSceneAudio = useCallback(
    (sceneSpec: DemoSceneSpec, options: { restart?: boolean; source: 'auto' | 'gesture' | 'manual' }) => {
      const audio = narrationRef.current;
      if (
        !audio ||
        isDisposingRef.current ||
        unavailableRef.current ||
        userMutedRef.current
      ) {
        return;
      }

      if (options.source === 'gesture') {
        if (retryCountRef.current >= MAX_AUTO_RETRY) return;
        retryCountRef.current += 1;
      }

      const needsSwap = loadedSceneRef.current !== sceneSpec.id;
      if (needsSwap) {
        audio.pause();
        loadedSceneRef.current = sceneSpec.id;
        sceneAudioEndedRef.current = null;
        audio.src = sceneSpec.audioSrc;
        audio.load();
      } else if (options.restart) {
        sceneAudioEndedRef.current = null;
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      } else if (sceneAudioEndedRef.current === sceneSpec.id) {
        // Current scene's narration already completed naturally; don't repeat mid-scene on resume
        return;
      }

      if (playInFlightRef.current) return;
      if (!needsSwap && !options.restart && !audio.paused && !audio.ended) {
        setNarrationStatus('playing');
        return;
      }

      playInFlightRef.current = true;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            playInFlightRef.current = false;
            if (isDisposingRef.current || unavailableRef.current || userMutedRef.current) {
              audio.pause();
              return;
            }
            if (!audio.paused) {
              autoplayBlockedRef.current = false;
              setNarrationStatus('playing');
            }
          })
          .catch(() => {
            playInFlightRef.current = false;
            if (isDisposingRef.current || unavailableRef.current) return;
            if (!userMutedRef.current) {
              autoplayBlockedRef.current = true;
              setNarrationStatus('blocked');
            }
          });
      } else {
        playInFlightRef.current = false;
        if (!audio.paused) {
          autoplayBlockedRef.current = false;
          setNarrationStatus('playing');
        } else if (!userMutedRef.current) {
          autoplayBlockedRef.current = true;
          setNarrationStatus('blocked');
        }
      }
    },
    []
  );

  // Sync narration playback cleanly with play/pause and scene progression
  useEffect(() => {
    const audio = narrationRef.current;
    if (!audio || isDisposingRef.current || unavailableRef.current) return;

    if (userMutedRef.current) {
      audio.pause();
      setNarrationStatus('muted');
      return;
    }

    if (!isPlaying) {
      playInFlightRef.current = false;
      audio.pause();
      if (!autoplayBlockedRef.current) {
        setNarrationStatus('paused');
      }
      return;
    }

    if (autoplayBlockedRef.current) {
      return;
    }

    playSceneAudio(activeSceneSpec, { source: 'auto' });
  }, [isPlaying, scene, activeSceneSpec, playSceneAudio]);

  // Real playback clock advancing smoothly across the 4 scenes
  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setElapsedMs((prev) => {
        const next = prev + delta;
        if (next >= TOTAL_DURATION_MS) {
          setIsPlaying(false);
          return TOTAL_DURATION_MS;
        }
        return next;
      });

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTickRef.current = null;
    };
  }, [isPlaying]);

  // Honest autoplay recovery: resume narration on the first user interaction inside the demo
  useEffect(() => {
    if (
      narrationStatus !== 'blocked' ||
      userMutedRef.current ||
      unavailableRef.current ||
      !isPlaying
    ) {
      return;
    }

    const handleFirstGesture = (event: Event) => {
      if (userMutedRef.current || unavailableRef.current || isDisposingRef.current || !isPlaying) {
        return;
      }
      if (event instanceof KeyboardEvent && (event.key === 'Escape' || event.key === 'Tab')) {
        return;
      }
      const target = event.target;
      if (
        target instanceof Element &&
        (target.closest('[data-demo-audio-toggle]') || target.closest('[data-tour-exit]'))
      ) {
        return;
      }
      playSceneAudio(activeSceneSpec, { source: 'gesture' });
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
  }, [narrationStatus, isPlaying, activeSceneSpec, playSceneAudio]);

  // Smooth typing progression across Scene 1
  const typingProgress = Math.max(0, Math.min(1, (elapsedMs - 600) / 5200));
  const typedLength = prefersReducedRef.current
    ? DEMO_QUESTION.length
    : Math.round(typingProgress * DEMO_QUESTION.length);

  const handleToggleMute = useCallback(() => {
    const audio = narrationRef.current;
    if (!audio || unavailableRef.current) {
      setNarrationStatus('unavailable');
      return;
    }

    if (narrationStatus === 'playing' || (!userMutedRef.current && !audio.paused)) {
      userMutedRef.current = true;
      audio.pause();
      setNarrationStatus('muted');
      return;
    }

    userMutedRef.current = false;
    autoplayBlockedRef.current = false;
    retryCountRef.current = 0;
    if (isPlaying) {
      playSceneAudio(activeSceneSpec, {
        restart: sceneAudioEndedRef.current === activeSceneSpec.id,
        source: 'manual',
      });
    } else {
      setNarrationStatus('paused');
    }
  }, [narrationStatus, isPlaying, activeSceneSpec, playSceneAudio]);

  const handleTogglePlay = useCallback(() => {
    if (isCompleted) {
      loadedSceneRef.current = null;
      sceneAudioEndedRef.current = null;
      autoplayBlockedRef.current = false;
      stopNarration();
      setElapsedMs(0);
      setIsPlaying(true);
      if (!userMutedRef.current && !unavailableRef.current) {
        retryCountRef.current = 0;
        playSceneAudio(DEMO_SCENES[0], { restart: true, source: 'manual' });
      }
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
    } else {
      autoplayBlockedRef.current = false;
      setIsPlaying(true);
      if (!userMutedRef.current && !unavailableRef.current) {
        retryCountRef.current = 0;
        playSceneAudio(activeSceneSpec, { source: 'manual' });
      }
    }
  }, [isCompleted, isPlaying, activeSceneSpec, stopNarration, playSceneAudio]);

  const handleReplay = useCallback(() => {
    loadedSceneRef.current = null;
    sceneAudioEndedRef.current = null;
    autoplayBlockedRef.current = false;
    stopNarration();
    setElapsedMs(0);
    setIsPlaying(true);
    if (!userMutedRef.current && !unavailableRef.current) {
      retryCountRef.current = 0;
      playSceneAudio(DEMO_SCENES[0], { restart: true, source: 'manual' });
    }
  }, [stopNarration, playSceneAudio]);

  const handleJumpToScene = useCallback(
    (sceneSpec: DemoSceneSpec) => {
      stopNarration();
      loadedSceneRef.current = null;
      sceneAudioEndedRef.current = null;
      autoplayBlockedRef.current = false;
      setElapsedMs(sceneSpec.startMs);
      if (isPlaying && !userMutedRef.current && !unavailableRef.current) {
        retryCountRef.current = 0;
        playSceneAudio(sceneSpec, { restart: true, source: 'manual' });
      }
    },
    [isPlaying, stopNarration, playSceneAudio]
  );

  const handleExploreCyber = useCallback(() => {
    setIsPlaying(false);
    narrationRef.current?.pause();
    onExploreCyberInsurance();
  }, [onExploreCyberInsurance]);

  const handleBackClick = useCallback(() => {
    stopNarration();
    onBack();
  }, [stopNarration, onBack]);

  const handleContinueClick = useCallback(() => {
    stopNarration();
    onContinue();
  }, [stopNarration, onContinue]);

  const handleExitClick = useCallback(() => {
    stopNarration();
    onExit();
  }, [stopNarration, onExit]);

  const containerHeightStyle: React.CSSProperties | undefined = viewportHeight
    ? { height: `${viewportHeight}px` }
    : undefined;

  return (
    <div
      style={containerHeightStyle}
      className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center bg-[#001A36]/88 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Step 4 of 6 — Ask Vyapar walkthrough"
    >
      <div className="relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-gradient-to-b from-[#002850] via-[#00315F] to-[#004C8F] text-white sm:h-[min(88vh,760px)] sm:rounded-[22px] sm:border sm:border-white/16 sm:shadow-[0_24px_64px_rgba(0,18,42,0.55)]">
        {/* Restrained HDFC red top accent bar */}
        <div className="h-[3px] w-full shrink-0 bg-[#ED232A]" aria-hidden="true" />

        {/* Top bar: step indicator, walkthrough label, sound control, exit */}
        <header className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-white tabular-nums">
                4 of {TOTAL_TOUR_STEPS}
              </span>
              <span className="truncate text-[10.5px] font-medium text-[#C9DDF4]">
                Example walkthrough
              </span>
            </div>
            <p className="mt-0.5 truncate text-[12px] font-semibold text-[#E5EFF9]">
              {activeSceneSpec.label}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {narrationStatus === 'blocked' ? (
              <button
                type="button"
                data-demo-audio-toggle="true"
                onClick={handleToggleMute}
                aria-label="Narration paused by browser — tap to enable sound"
                title="Narration paused by browser — tap to enable"
                className="inline-flex h-8 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <VolumeX className="h-3.5 w-3.5" strokeWidth={2.1} />
                <span>Tap for sound</span>
              </button>
            ) : (
              <button
                type="button"
                data-demo-audio-toggle="true"
                onClick={handleToggleMute}
                disabled={narrationStatus === 'unavailable'}
                aria-label={
                  narrationStatus === 'playing'
                    ? 'Mute narration'
                    : narrationStatus === 'unavailable'
                      ? 'Narration unavailable'
                      : narrationStatus === 'muted'
                        ? 'Unmute narration'
                        : 'Enable narration'
                }
                title={
                  narrationStatus === 'playing'
                    ? 'Narration playing — tap to mute'
                    : narrationStatus === 'muted'
                      ? 'Narration muted — tap to unmute'
                      : narrationStatus === 'unavailable'
                        ? 'Narration unavailable'
                        : 'Narration ready'
                }
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                {narrationStatus === 'playing' ? (
                  <Volume2 className="h-4 w-4" strokeWidth={2.1} />
                ) : (
                  <VolumeX className="h-4 w-4" strokeWidth={2.1} />
                )}
              </button>
            )}

            <button
              type="button"
              data-tour-exit="true"
              onClick={handleExitClick}
              aria-label="Close walkthrough and exit tour"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </header>

        {/* Main portrait-first visual frame */}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
          {scene < 4 ? (
            <div className="flex h-full min-h-[380px] flex-col overflow-hidden rounded-[18px] border border-white/18 bg-white text-[#1A1F2C] shadow-[0_14px_34px_rgba(0,18,40,0.34)]">
              {/* Authentic SmartHub Vyapar Ask Vyapar app chrome */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#EDF0F5] bg-white px-3.5 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white"
                    style={{
                      background: 'linear-gradient(135deg, #1D5EF0 0%, #6338E8 100%)',
                    }}
                    aria-hidden="true"
                  >
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <p className="text-[13.5px] font-bold text-[#1A1F2C]">
                      Ask Vyapar
                    </p>
                    <p className="text-[10.5px] font-medium text-[#1349C5]">
                      On BizView
                    </p>
                  </div>
                </div>
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-[#E6EAF2] bg-white p-0.5">
                  <img
                    src={HDFC_LOGO_SRC}
                    alt="HDFC Bank"
                    width={22}
                    height={22}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              {/* Conversation stage */}
              <div className="flex flex-1 flex-col justify-center space-y-3 overflow-y-auto px-3.5 py-4">
                {scene === 1 && (
                  <div className="space-y-3 demo-fade-in">
                    <div className="rounded-[12px] bg-[#F2F4F8] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#343B48]">
                      Hello! How can I help with your business today?
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#5B6472]">
                        You ask
                      </p>
                      <div className="rounded-[14px] border border-[#C6D5EE] bg-[#F8FAFF] px-3.5 py-3 shadow-[0_2px_6px_rgba(19,73,197,0.06)]">
                        <p className="min-h-[38px] text-[13.5px] font-medium leading-[1.45] text-[#1A1F2C]">
                          <span>{DEMO_QUESTION.slice(0, typedLength)}</span>
                          <span
                            className="demo-caret ml-[1px] inline-block h-[14px] w-[1.5px] translate-y-[2px] bg-[#1349C5]"
                            aria-hidden="true"
                          />
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {scene >= 2 && (
                  <div className="space-y-3">
                    {/* Merchant's message */}
                    <div className="demo-fade-in flex justify-end">
                      <div className="max-w-[88%] rounded-[14px] rounded-tr-[4px] bg-[#082468] px-3.5 py-2.5 text-[13px] font-medium leading-[1.42] text-white">
                        {DEMO_QUESTION}
                      </div>
                    </div>

                    {/* Warm, natural assistant reply */}
                    <div className="demo-fade-in flex items-start gap-2.5">
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF2FE] text-[#1349C5]"
                        aria-hidden="true"
                      >
                        <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
                      </span>
                      <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="rounded-[14px] rounded-tl-[4px] border border-[#E2E8F4] bg-[#F7F9FC] px-3.5 py-2.5 text-[13px] leading-[1.48] text-[#1A1F2C]">
                          {DEMO_AI_UNDERSTANDING}
                        </div>

                        {scene >= 3 && (
                          <div className="demo-fade-in space-y-2.5">
                            <p className="px-0.5 text-[12.5px] leading-[1.48] text-[#343B48]">
                              {DEMO_AI_RESPONSE}
                            </p>

                            {/* Helpful Cyber Insurance card using existing approved detail destination */}
                            <div className="rounded-[12px] border border-[#C9D8EE] bg-white p-3 shadow-[0_3px_12px_rgba(8,36,104,0.06)]">
                              <div className="flex items-center gap-2.5">
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#EEF3FC] text-[#082468]"
                                  aria-hidden="true"
                                >
                                  <ShieldCheck className="h-[19px] w-[19px]" strokeWidth={1.9} />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[13.5px] font-bold leading-snug text-[#082468]">
                                    Cyber Insurance
                                  </p>
                                  <p className="mt-0.5 text-[12px] leading-[1.35] text-[#4E5D73]">
                                    Explore available cover
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handleExploreCyber}
                                className="mt-2.5 inline-flex h-8 w-full items-center justify-center rounded-[8px] border border-[#1349C5] bg-[#F4F7FC] px-3 text-[12px] font-semibold text-[#1349C5] transition-colors hover:bg-[#E7EEF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                              >
                                Explore
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quiet caption bar inside frame */}
              <div className="shrink-0 border-t border-[#EDF0F5] bg-[#F8FAFD] px-3.5 py-2 text-center text-[11px] font-medium text-[#52627A]">
                Illustrative example · Your chats remain unchanged
              </div>
            </div>
          ) : (
            /* Scene 4 — Short warm reassurance immediately before Step 5 */
            <div className="demo-fade-in flex h-full min-h-[380px] flex-col items-center justify-center rounded-[18px] border border-white/16 bg-[#00264C]/55 px-6 py-8 text-center">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-[12px] bg-white p-1.5 shadow-[0_8px_22px_rgba(0,18,42,0.34)]">
                <img
                  src={HDFC_LOGO_SRC}
                  alt="HDFC Bank"
                  width={36}
                  height={36}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="mb-4 h-[2px] w-10 rounded-full bg-[#ED232A]" aria-hidden="true" />

              <p className="max-w-[280px] text-[19px] font-semibold leading-[1.4] tracking-[-0.015em] text-white">
                Whenever you need help, just ask. We&apos;re right here.
              </p>
            </div>
          )}
        </main>

        {/* Playback controls & tour navigation */}
        <footer className="shrink-0 space-y-3 border-t border-white/15 bg-[#002447]/65 px-4 pt-3 pb-3 pb-safe">
          {/* Interactive scene timeline */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#D6E6F7] tabular-nums">
              <span>{formatTime(elapsedMs)}</span>
              <span className="flex items-center gap-1.5">
                {DEMO_SCENES.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleJumpToScene(spec)}
                    aria-label={`Jump to scene ${spec.id}: ${spec.label}`}
                    className={`h-1.5 rounded-full transition-all ${
                      scene === spec.id
                        ? 'w-4 bg-[#ED232A]'
                        : scene > spec.id
                          ? 'w-2 bg-white/75'
                          : 'w-2 bg-white/25'
                    }`}
                  />
                ))}
              </span>
              <span>{formatTime(TOTAL_DURATION_MS)}</span>
            </div>

            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-[#ED232A] transition-[width] duration-75"
                style={{ width: `${Math.round(progress * 1000) / 10}%` }}
              />
            </div>
          </div>

          {/* Primary playback controls */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause walkthrough' : isCompleted ? 'Watch walkthrough again' : 'Play walkthrough'}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/28 bg-white/12 px-3 text-[12px] font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>{isCompleted ? 'Watch again' : 'Play'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay walkthrough from start"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/24 bg-white/8 px-2.5 text-[12px] font-semibold text-[#E5EFF9] transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.1} />
                <span>Replay</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleBackClick}
                className="inline-flex h-9 items-center gap-1 rounded-[8px] border border-white/28 bg-white/10 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleContinueClick}
                className="inline-flex h-9 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <span>Continue</span>
                <ArrowRight className="h-3 w-3" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
