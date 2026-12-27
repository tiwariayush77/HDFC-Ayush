import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { formatTemplate, useLanguage } from '../../i18n/LanguageContext';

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

// Base scene timings calibrated to natural Indian English voiceover lengths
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

function findMatchingSpeechVoice(bcp47: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const target = bcp47.toLowerCase();
  const prefix = target.split('-')[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ??
    voices.find((v) => v.lang.toLowerCase() === prefix) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${prefix}-`)) ??
    null
  );
}

/**
 * Controlled full-screen in-app walkthrough for Step 4 with synchronised
 * English MP3 narration (for English mode) or device speechSynthesis fallback
 * strictly when a matching BCP-47 voice is available for non-English modes.
 * Never plays English narration MP3s when a non-English language is active.
 * Isolated from real Ask Vyapar chat history and recommendation counters.
 */
export function AskVyaparDemoVideoModal({
  onExploreCyberInsurance,
  onBack,
  onContinue,
  onExit,
}: AskVyaparDemoVideoModalProps) {
  const { language, languageMeta, t } = useLanguage();
  const isEnglish = language === 'en';
  const demoText = t.tour.demo;
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [narrationStatus, setNarrationStatus] = useState<NarrationStatus>('idle');
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const [voicesVersion, setVoicesVersion] = useState(0);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);
  const prefersReducedRef = useRef(false);

  // Single-instance narration audio refs (used strictly when language === 'en')
  const narrationRef = useRef<HTMLAudioElement | null>(null);
  const loadedSceneRef = useRef<SceneId | null>(null);
  const sceneAudioEndedRef = useRef<SceneId | null>(null);
  const spokenSceneRef = useRef<SceneId | null>(null);
  const userMutedRef = useRef(false);
  const unavailableRef = useRef(false);
  const autoplayBlockedRef = useRef(false);
  const isDisposingRef = useRef(false);
  const playInFlightRef = useRef(false);
  const retryCountRef = useRef(0);

  const localizedScenes = useMemo<readonly DemoSceneSpec[]>(
    () => [
      { ...DEMO_SCENES[0], label: demoText.scene1Label },
      { ...DEMO_SCENES[1], label: demoText.scene2Label },
      { ...DEMO_SCENES[2], label: demoText.scene3Label },
      { ...DEMO_SCENES[3], label: demoText.scene4Label },
    ],
    [demoText.scene1Label, demoText.scene2Label, demoText.scene3Label, demoText.scene4Label]
  );

  const matchedVoice = useMemo(() => {
    if (isEnglish) return null;
    void voicesVersion;
    return findMatchingSpeechVoice(languageMeta.bcp47);
  }, [isEnglish, languageMeta.bcp47, voicesVersion]);

  const activeSceneSpec = localizedScenes[getSceneForElapsed(elapsedMs).id - 1];
  const scene = activeSceneSpec.id;
  const progress = Math.max(0, Math.min(1, elapsedMs / TOTAL_DURATION_MS));
  const isCompleted = progress >= 1;

  const sceneNarrationLine = useCallback(
    (sceneId: SceneId): string => {
      switch (sceneId) {
        case 1:
          return demoText.narrationLines.scene1;
        case 2:
          return demoText.narrationLines.scene2;
        case 3:
          return demoText.narrationLines.scene3;
        case 4:
          return demoText.narrationLines.scene4;
      }
    },
    [demoText.narrationLines]
  );

  const cancelSpeechSynthesis = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
    }
  }, []);

  // Refresh available speechSynthesis voices when browser loads them asynchronously
  useEffect(() => {
    if (isEnglish || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const synth = window.speechSynthesis;
    const handleVoicesChanged = () => setVoicesVersion((v) => v + 1);
    synth.addEventListener?.('voiceschanged', handleVoicesChanged);
    return () => {
      synth.removeEventListener?.('voiceschanged', handleVoicesChanged);
    };
  }, [isEnglish]);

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
      cancelSpeechSynthesis();
    };
  }, [cancelSpeechSynthesis]);

  const stopNarration = useCallback(() => {
    cancelSpeechSynthesis();
    spokenSceneRef.current = null;
    const audio = narrationRef.current;
    if (!audio) return;
    playInFlightRef.current = false;
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata loads
    }
  }, [cancelSpeechSynthesis]);

  const playSceneSpeech = useCallback(
    (sceneId: SceneId, restart = false) => {
      if (isEnglish || isDisposingRef.current || userMutedRef.current) return;
      if (!matchedVoice || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setNarrationStatus('unavailable');
        return;
      }
      if (!restart && spokenSceneRef.current === sceneId) {
        return;
      }
      cancelSpeechSynthesis();
      spokenSceneRef.current = sceneId;
      try {
        const utterance = new SpeechSynthesisUtterance(sceneNarrationLine(sceneId));
        utterance.lang = languageMeta.bcp47;
        utterance.voice = matchedVoice;
        utterance.onstart = () => {
          if (!isDisposingRef.current && !userMutedRef.current) {
            setNarrationStatus('playing');
          }
        };
        utterance.onend = () => {
          if (!isDisposingRef.current && !userMutedRef.current) {
            setNarrationStatus('idle');
          }
        };
        utterance.onerror = () => {
          if (!isDisposingRef.current && !userMutedRef.current) {
            setNarrationStatus('unavailable');
          }
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        setNarrationStatus('unavailable');
      }
    },
    [isEnglish, matchedVoice, languageMeta.bcp47, sceneNarrationLine, cancelSpeechSynthesis]
  );

  const playSceneAudio = useCallback(
    (sceneSpec: DemoSceneSpec, options: { restart?: boolean; source: 'auto' | 'gesture' | 'manual' }) => {
      // Never play English MP3 narration when a non-English language is selected
      if (!isEnglish) {
        playSceneSpeech(sceneSpec.id, options.restart);
        return;
      }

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
    [isEnglish, playSceneSpeech]
  );

  // Stop any previous language's narration cleanly on language switch
  useEffect(() => {
    stopNarration();
    loadedSceneRef.current = null;
    sceneAudioEndedRef.current = null;
    autoplayBlockedRef.current = false;
    if (!isEnglish && !matchedVoice && !userMutedRef.current) {
      setNarrationStatus('unavailable');
    }
  }, [language, isEnglish, matchedVoice, stopNarration]);

  // Sync narration playback cleanly with play/pause, scene progression and language
  useEffect(() => {
    if (isDisposingRef.current) return;

    if (!isEnglish) {
      const audio = narrationRef.current;
      if (audio) {
        playInFlightRef.current = false;
        audio.pause();
      }
      if (userMutedRef.current) {
        cancelSpeechSynthesis();
        setNarrationStatus('muted');
        return;
      }
      if (!matchedVoice) {
        cancelSpeechSynthesis();
        setNarrationStatus('unavailable');
        return;
      }
      if (!isPlaying) {
        cancelSpeechSynthesis();
        setNarrationStatus('paused');
        return;
      }
      playSceneSpeech(scene, false);
      return;
    }

    const audio = narrationRef.current;
    if (!audio || unavailableRef.current) return;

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
  }, [isEnglish, matchedVoice, isPlaying, scene, activeSceneSpec, playSceneAudio, playSceneSpeech, cancelSpeechSynthesis]);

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
    ? demoText.question.length
    : Math.round(typingProgress * demoText.question.length);

  const handleToggleMute = useCallback(() => {
    if (!isEnglish) {
      if (!matchedVoice) {
        setNarrationStatus('unavailable');
        return;
      }
      if (narrationStatus === 'playing' || !userMutedRef.current) {
        userMutedRef.current = true;
        cancelSpeechSynthesis();
        setNarrationStatus('muted');
        return;
      }
      userMutedRef.current = false;
      if (isPlaying) {
        playSceneSpeech(scene, true);
      } else {
        setNarrationStatus('paused');
      }
      return;
    }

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
  }, [isEnglish, matchedVoice, narrationStatus, isPlaying, scene, activeSceneSpec, playSceneAudio, playSceneSpeech, cancelSpeechSynthesis]);

  const handleTogglePlay = useCallback(() => {
    const canSpeak = isEnglish ? !unavailableRef.current : Boolean(matchedVoice);
    if (isCompleted) {
      loadedSceneRef.current = null;
      sceneAudioEndedRef.current = null;
      spokenSceneRef.current = null;
      autoplayBlockedRef.current = false;
      stopNarration();
      setElapsedMs(0);
      setIsPlaying(true);
      if (!userMutedRef.current && canSpeak) {
        retryCountRef.current = 0;
        playSceneAudio(localizedScenes[0], { restart: true, source: 'manual' });
      }
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
    } else {
      autoplayBlockedRef.current = false;
      setIsPlaying(true);
      if (!userMutedRef.current && canSpeak) {
        retryCountRef.current = 0;
        playSceneAudio(activeSceneSpec, { source: 'manual' });
      }
    }
  }, [isEnglish, matchedVoice, isCompleted, isPlaying, activeSceneSpec, localizedScenes, stopNarration, playSceneAudio]);

  const handleReplay = useCallback(() => {
    const canSpeak = isEnglish ? !unavailableRef.current : Boolean(matchedVoice);
    loadedSceneRef.current = null;
    sceneAudioEndedRef.current = null;
    spokenSceneRef.current = null;
    autoplayBlockedRef.current = false;
    stopNarration();
    setElapsedMs(0);
    setIsPlaying(true);
    if (!userMutedRef.current && canSpeak) {
      retryCountRef.current = 0;
      playSceneAudio(localizedScenes[0], { restart: true, source: 'manual' });
    }
  }, [isEnglish, matchedVoice, localizedScenes, stopNarration, playSceneAudio]);

  const handleJumpToScene = useCallback(
    (sceneSpec: DemoSceneSpec) => {
      const canSpeak = isEnglish ? !unavailableRef.current : Boolean(matchedVoice);
      stopNarration();
      loadedSceneRef.current = null;
      sceneAudioEndedRef.current = null;
      spokenSceneRef.current = null;
      autoplayBlockedRef.current = false;
      setElapsedMs(sceneSpec.startMs);
      if (isPlaying && !userMutedRef.current && canSpeak) {
        retryCountRef.current = 0;
        playSceneAudio(sceneSpec, { restart: true, source: 'manual' });
      }
    },
    [isEnglish, matchedVoice, isPlaying, stopNarration, playSceneAudio]
  );

  const handleExploreCyber = useCallback(() => {
    setIsPlaying(false);
    narrationRef.current?.pause();
    cancelSpeechSynthesis();
    onExploreCyberInsurance();
  }, [cancelSpeechSynthesis, onExploreCyberInsurance]);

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

  const stepCounterLabel = formatTemplate(t.tour.stepOf, {
    step: 4,
    total: TOTAL_TOUR_STEPS,
  });

  return (
    <div
      style={containerHeightStyle}
      className="pointer-events-auto fixed inset-0 z-[90] flex items-center justify-center bg-[#001A36]/88 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${stepCounterLabel} — ${demoText.exampleLabel}`}
    >
      <div className="relative mx-auto flex h-full w-full max-w-[430px] flex-col overflow-hidden bg-gradient-to-b from-[#002850] via-[#00315F] to-[#004C8F] text-white sm:h-[min(88vh,760px)] sm:rounded-[22px] sm:border sm:border-white/16 sm:shadow-[0_24px_64px_rgba(0,18,42,0.55)]">
        {/* Restrained HDFC red top accent bar */}
        <div className="h-[3px] w-full shrink-0 bg-[#ED232A]" aria-hidden="true" />

        {/* Top bar: step indicator, walkthrough label, sound control, exit */}
        <header className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-white tabular-nums">
                {stepCounterLabel}
              </span>
              <span className="truncate text-[10.5px] font-medium text-[#C9DDF4]">
                {demoText.exampleLabel}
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
                aria-label={demoText.tapForSound}
                title={demoText.tapForSound}
                className="inline-flex h-8 items-center gap-1 rounded-full border border-white/28 bg-white/14 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <VolumeX className="h-3.5 w-3.5" strokeWidth={2.1} />
                <span>{demoText.tapForSound}</span>
              </button>
            ) : (
              <button
                type="button"
                data-demo-audio-toggle="true"
                onClick={handleToggleMute}
                disabled={narrationStatus === 'unavailable'}
                aria-label={
                  narrationStatus === 'playing'
                    ? t.tour.soundMute
                    : narrationStatus === 'unavailable'
                      ? demoText.narrationUnavailable
                      : t.tour.soundEnable
                }
                title={
                  narrationStatus === 'playing'
                    ? t.tour.soundMute
                    : narrationStatus === 'unavailable'
                      ? demoText.narrationUnavailable
                      : t.tour.soundEnable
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
              aria-label={t.tour.exitTourAria}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
          </div>
        </header>

        {!isEnglish && narrationStatus === 'unavailable' && (
          <div className="mx-4 mb-1 shrink-0 rounded-[8px] border border-white/18 bg-white/10 px-3 py-1.5 text-center text-[11px] font-medium leading-snug text-[#E5EFF9]">
            {demoText.narrationUnavailable}
          </div>
        )}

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
                      {t.askVyapar.screens.bizview}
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
                      {demoText.greeting}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#5B6472]">
                        {demoText.youAsk}
                      </p>
                      <div className="rounded-[14px] border border-[#C6D5EE] bg-[#F8FAFF] px-3.5 py-3 shadow-[0_2px_6px_rgba(19,73,197,0.06)]">
                        <p className="min-h-[38px] text-[13.5px] font-medium leading-[1.45] text-[#1A1F2C]">
                          <span>{demoText.question.slice(0, typedLength)}</span>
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
                        {demoText.question}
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
                          {demoText.aiUnderstanding}
                        </div>

                        {scene >= 3 && (
                          <div className="demo-fade-in space-y-2.5">
                            <p className="px-0.5 text-[12.5px] leading-[1.48] text-[#343B48]">
                              {demoText.aiResponse}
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
                                    {demoText.cyberTitle}
                                  </p>
                                  <p className="mt-0.5 text-[12px] leading-[1.35] text-[#4E5D73]">
                                    {demoText.cyberSubtitle}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handleExploreCyber}
                                className="mt-2.5 inline-flex h-8 w-full items-center justify-center rounded-[8px] border border-[#1349C5] bg-[#F4F7FC] px-3 text-[12px] font-semibold text-[#1349C5] transition-colors hover:bg-[#E7EEF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1349C5]/40"
                              >
                                {demoText.cyberCta}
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
                {demoText.caption}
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
                {demoText.endingLine}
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
                {localizedScenes.map((spec) => (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => handleJumpToScene(spec)}
                    aria-label={`${spec.id}: ${spec.label}`}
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
                aria-label={isPlaying ? demoText.pause : isCompleted ? demoText.watchAgain : demoText.play}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/28 bg-white/12 px-3 text-[12px] font-semibold text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" strokeWidth={2.2} />
                    <span>{demoText.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>{isCompleted ? demoText.watchAgain : demoText.play}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label={demoText.replay}
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-white/24 bg-white/8 px-2.5 text-[12px] font-semibold text-[#E5EFF9] transition-colors hover:bg-white/16 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.1} />
                <span>{demoText.replay}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleBackClick}
                className="inline-flex h-9 items-center gap-1 rounded-[8px] border border-white/28 bg-white/10 px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/18 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <ArrowLeft className="h-3 w-3" strokeWidth={2} />
                <span>{t.common.back}</span>
              </button>

              <button
                type="button"
                onClick={handleContinueClick}
                className="inline-flex h-9 items-center gap-1 rounded-[8px] bg-white px-3.5 text-[12px] font-semibold text-[#00315F] transition-colors hover:bg-[#E5EFF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <span>{t.common.continue}</span>
                <ArrowRight className="h-3 w-3" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
