import { useCallback, useEffect, useRef, useState } from 'react';

export type TourAudioStatus = 'idle' | 'playing' | 'muted' | 'blocked' | 'unavailable';

const TOUR_AUDIO_SRC = '/assets/aistudio/hdfc_gitter_9a4aa2db.mp3';
const TOUR_AUDIO_TARGET_VOLUME = 0.1;
const TOUR_AUDIO_FADE_IN_MS = 600;
const TOUR_AUDIO_FADE_OUT_MS = 280;
const TOUR_AUDIO_FADE_STEP_MS = 40;
const MAX_AUTO_AUDIO_RETRIES = 3;

interface UseTourAudioOptions {
  /** True during startup welcome screen AND while the guided tour or closing screen is active */
  active: boolean;
  /** True while Step 4 full-screen walkthrough narration is open so audio never overlaps */
  pausedForNarration: boolean;
}

export interface TourAudioController {
  audioStatus: TourAudioStatus;
  toggleAudio: () => void;
  /** Safe to invoke synchronously inside a user gesture (e.g., Skip Intro, Start Tour, Next/Back) */
  recoverOnUserGesture: () => void;
  /** Creates and starts playback synchronously inside a manual tour-start gesture */
  startOnGesture: () => void;
  /** Stops and resets background audio immediately (e.g., on tour skip/exit/completion) */
  stopImmediately: () => void;
}

/**
 * Single-instance guided-tour background audio controller owned at the app root.
 * Starts attempting playback immediately on application startup (during the welcome screen),
 * survives seamlessly into Step 1 and across tour steps/tabs without restarting,
 * pauses cleanly during Step 4 narration, recovers honestly from browser autoplay blocks
 * on the first eligible user gesture, and disposes completely on exit or unmount.
 */
export function useTourAudio({
  active,
  pausedForNarration,
}: UseTourAudioOptions): TourAudioController {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const audioUnavailableRef = useRef(false);
  const playInFlightRef = useRef(false);
  const isDisposingRef = useRef(false);
  const pausedForNarrationRef = useRef(false);
  const autoRetryCountRef = useRef(0);

  const [audioStatus, setAudioStatus] = useState<TourAudioStatus>('idle');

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

  const stopImmediately = useCallback(() => {
    clearFadeTimer();
    playInFlightRef.current = false;
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Ignore seek errors if metadata never loaded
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
        pausedForNarrationRef.current ||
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
              pausedForNarrationRef.current ||
              audio.paused
            ) {
              if (pausedForNarrationRef.current || userMutedRef.current) {
                audio.pause();
              }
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
            } else if (!userMutedRef.current && !pausedForNarrationRef.current) {
              setAudioStatus('blocked');
            }
          });
      } else {
        playInFlightRef.current = false;
        if (!audio.paused) {
          setAudioStatus('playing');
          fadeAudioTo(audio, TOUR_AUDIO_TARGET_VOLUME, TOUR_AUDIO_FADE_IN_MS);
        } else if (!userMutedRef.current && !pausedForNarrationRef.current) {
          setAudioStatus('blocked');
        }
      }
    },
    [fadeAudioTo]
  );

  // Single audio instance lifecycle tied strictly to active startup/tour session
  useEffect(() => {
    if (!active) {
      setAudioStatus('idle');
      return;
    }

    isDisposingRef.current = false;
    userMutedRef.current = false;
    pausedForNarrationRef.current = false;
    autoRetryCountRef.current = 0;

    if (typeof Audio === 'undefined') {
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
      return;
    }

    // Reuse an element created synchronously inside a manual start gesture to avoid duplicates
    const existing = audioRef.current;
    const audio = existing ?? new Audio(TOUR_AUDIO_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    if (!existing) {
      audio.volume = 0;
      audioRef.current = audio;
    }
    audioUnavailableRef.current = false;

    const handleError = () => {
      if (isDisposingRef.current) return;
      clearFadeTimer();
      playInFlightRef.current = false;
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
    };

    const handlePlaying = () => {
      if (
        isDisposingRef.current ||
        userMutedRef.current ||
        audioUnavailableRef.current ||
        pausedForNarrationRef.current
      ) {
        return;
      }
      setAudioStatus('playing');
    };

    const handlePause = () => {
      if (isDisposingRef.current || audioUnavailableRef.current || pausedForNarrationRef.current) {
        return;
      }
      setAudioStatus(userMutedRef.current ? 'muted' : 'blocked');
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('playing', handlePlaying);
    audio.addEventListener('pause', handlePause);

    // Attempt autoplay immediately when the startup welcome screen or tour begins
    // (skips double-play if already started synchronously inside a manual Start Tour gesture)
    if (audio.paused && !playInFlightRef.current) {
      attemptStartAudio('autoplay');
    } else if (!audio.paused && !audio.ended) {
      setAudioStatus('playing');
    }

    return () => {
      isDisposingRef.current = true;
      playInFlightRef.current = false;
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('playing', handlePlaying);
      audio.removeEventListener('pause', handlePause);
      stopImmediately();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    };
  }, [active, attemptStartAudio, clearFadeTimer, stopImmediately]);

  // Pause background music cleanly while Step 4 demo narration is active
  useEffect(() => {
    const audio = audioRef.current;
    if (!active || !audio || isDisposingRef.current || audioUnavailableRef.current) {
      return;
    }

    if (pausedForNarration) {
      pausedForNarrationRef.current = true;
      clearFadeTimer();
      if (!audio.paused) {
        audio.pause();
      }
      return;
    }

    if (pausedForNarrationRef.current) {
      pausedForNarrationRef.current = false;
      if (!userMutedRef.current) {
        attemptStartAudio('autoplay');
      }
    }
  }, [active, pausedForNarration, attemptStartAudio, clearFadeTimer]);

  // One-time passive first-interaction recovery when browser blocks startup autoplay
  useEffect(() => {
    if (
      !active ||
      audioStatus !== 'blocked' ||
      userMutedRef.current ||
      audioUnavailableRef.current ||
      pausedForNarration
    ) {
      return;
    }

    let consumed = false;

    const removeAll = () => {
      window.removeEventListener('touchend', handleFirstGesture);
      window.removeEventListener('pointerup', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };

    const handleFirstGesture = (event: Event) => {
      if (
        consumed ||
        !active ||
        userMutedRef.current ||
        audioUnavailableRef.current ||
        isDisposingRef.current ||
        pausedForNarrationRef.current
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
      consumed = true;
      removeAll();
      attemptStartAudio('gesture');
    };

    window.addEventListener('touchend', handleFirstGesture, { passive: true });
    window.addEventListener('pointerup', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return removeAll;
  }, [active, audioStatus, pausedForNarration, attemptStartAudio]);

  const toggleAudio = useCallback(() => {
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

  const recoverOnUserGesture = useCallback(() => {
    if (
      !active ||
      userMutedRef.current ||
      audioUnavailableRef.current ||
      pausedForNarrationRef.current
    ) {
      return;
    }
    const audio = audioRef.current;
    if (audio && !audio.paused && !audio.ended) {
      setAudioStatus('playing');
      return;
    }
    attemptStartAudio('gesture');
  }, [active, attemptStartAudio]);

  const startOnGesture = useCallback(() => {
    if (typeof Audio === 'undefined') {
      audioUnavailableRef.current = true;
      setAudioStatus('unavailable');
      return;
    }
    isDisposingRef.current = false;
    userMutedRef.current = false;
    audioUnavailableRef.current = false;
    pausedForNarrationRef.current = false;
    autoRetryCountRef.current = 0;

    if (!audioRef.current) {
      const audio = new Audio(TOUR_AUDIO_SRC);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audioRef.current = audio;
    }
    attemptStartAudio('manual');
  }, [attemptStartAudio]);

  return {
    audioStatus,
    toggleAudio,
    recoverOnUserGesture,
    startOnGesture,
    stopImmediately,
  };
}
