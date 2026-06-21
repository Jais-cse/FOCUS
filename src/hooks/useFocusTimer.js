import { useCallback, useEffect, useRef, useState } from 'react';

// Drives a countdown timer using wall-clock timestamps (not just tick counting),
// so the displayed time stays accurate even if the tab is backgrounded/throttled.
//
// modes: 'focus' | 'short' | 'long'
export function useFocusTimer({ durations, onComplete }) {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(durations.focus * 60);
  const [isRunning, setIsRunning] = useState(false);

  const endTimeRef = useRef(null); // timestamp (ms) the timer should hit zero
  const rafRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  const prevDurationsRef = useRef(durations);
  const prevModeRef = useRef(mode);

  // Keep the latest onComplete callback available to the tick loop without
  // making the animation-frame effect re-subscribe on every render.
  // Refs are written in an effect (not render) to stay pure.
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const totalForMode = useCallback((m) => durations[m] * 60, [durations]);

  // Keep the displayed time in sync with Settings changes (or a mode switch)
  // while the timer is idle. Guarded so it only fires when durations/mode
  // actually changed since the last render, instead of unconditionally
  // calling setState every time this effect runs.
  useEffect(() => {
    const durationsChanged = prevDurationsRef.current !== durations;
    const modeChanged = prevModeRef.current !== mode;
    prevDurationsRef.current = durations;
    prevModeRef.current = mode;

    if (!isRunning && (durationsChanged || modeChanged)) {
      setSecondsLeft(totalForMode(mode));
    }
  }, [durations, mode, isRunning, totalForMode]);

  useEffect(() => {
    if (!isRunning) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return undefined;
    }

    const tick = () => {
      const msLeft = endTimeRef.current - Date.now();
      const secs = Math.max(0, Math.ceil(msLeft / 1000));
      setSecondsLeft(secs);

      if (msLeft <= 0) {
        setIsRunning(false);
        onCompleteRef.current?.(mode);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isRunning, mode]);

  const start = useCallback(() => {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);
  }, [secondsLeft]);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (targetMode = mode) => {
      setIsRunning(false);
      setSecondsLeft(totalForMode(targetMode));
    },
    [mode, totalForMode]
  );

  const switchMode = useCallback(
    (newMode) => {
      setIsRunning(false);
      setMode(newMode);
      setSecondsLeft(totalForMode(newMode));
    },
    [totalForMode]
  );

  const total = totalForMode(mode);
  const progress = total > 0 ? 1 - secondsLeft / total : 0;

  return {
    mode,
    secondsLeft,
    isRunning,
    total,
    progress,
    start,
    pause,
    reset,
    switchMode,
  };
}
