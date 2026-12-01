"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const ACTIVITY_EVENTS = [
  "pointermove",
  "pointerdown",
  "scroll",
  "keydown",
  "touchstart",
  "focusin",
] as const;

/**
 * Tracks page-level inactivity so Pip can drift into idle sleep after a quiet
 * stretch and immediately wake on any interaction.
 */
export function useMascotIdle(
  timeoutMs = 14000,
  enabled = true,
): {
  isAsleep: boolean;
  justWoke: boolean;
  wake: () => void;
} {
  const [isAsleep, setIsAsleep] = useState(false);
  const [justWoke, setJustWoke] = useState(false);
  const asleepRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);
  const wakeTimerRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (wakeTimerRef.current !== null) {
      window.clearTimeout(wakeTimerRef.current);
      wakeTimerRef.current = null;
    }
  }, []);

  const scheduleSleep = useCallback(() => {
    if (!enabled) return;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      asleepRef.current = true;
      setIsAsleep(true);
    }, timeoutMs);
  }, [enabled, timeoutMs]);

  const wake = useCallback(() => {
    const now = Date.now();
    // Throttle rapid pointermove resets to keep idle scheduling cheap.
    if (!asleepRef.current && now - lastActivityRef.current < 250) {
      return;
    }
    lastActivityRef.current = now;

    if (asleepRef.current) {
      asleepRef.current = false;
      setIsAsleep(false);
      setJustWoke(true);
      if (wakeTimerRef.current !== null) {
        window.clearTimeout(wakeTimerRef.current);
      }
      wakeTimerRef.current = window.setTimeout(() => {
        setJustWoke(false);
      }, 650);
    }

    scheduleSleep();
  }, [scheduleSleep]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      asleepRef.current = false;
      return;
    }

    scheduleSleep();

    const handleActivity = () => wake();
    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, handleActivity, { passive: true });
    }

    return () => {
      clearTimers();
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, handleActivity);
      }
    };
  }, [clearTimers, enabled, scheduleSleep, wake]);

  return {
    isAsleep: enabled ? isAsleep : false,
    justWoke: enabled ? justWoke : false,
    wake,
  };
}
