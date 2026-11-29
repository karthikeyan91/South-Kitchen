import { PrepTimer } from '../types';

export function computeRemainingSeconds(timer: PrepTimer, nowMs: number): number {
  if (timer.status === 'completed') return 0;
  if (timer.status !== 'running' || timer.endsAtMs === null) {
    return Math.max(0, Math.ceil(timer.remainingSeconds));
  }
  const diffMs = timer.endsAtMs - nowMs;
  if (diffMs <= 0) return 0;
  return Math.ceil(diffMs / 1000);
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const pad = (n: number) => String(n).padStart(2, '0');
  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export function createTimer(
  id: string,
  label: string,
  durationMinutes: number,
  nowMs: number,
  options: { autoStart?: boolean; recipeTitle?: string } = {}
): PrepTimer {
  const durationSeconds = Math.max(10, Math.round(durationMinutes * 60));
  const autoStart = options.autoStart ?? true;

  if (autoStart) {
    return {
      id,
      label: label.trim() || 'Kitchen Timer',
      recipeTitle: options.recipeTitle,
      durationSeconds,
      remainingSeconds: durationSeconds,
      status: 'running',
      startedAtMs: nowMs,
      endsAtMs: nowMs + durationSeconds * 1000,
    };
  }

  return {
    id,
    label: label.trim() || 'Kitchen Timer',
    recipeTitle: options.recipeTitle,
    durationSeconds,
    remainingSeconds: durationSeconds,
    status: 'idle',
    startedAtMs: null,
    endsAtMs: null,
  };
}

export function startOrResumeTimer(timer: PrepTimer, nowMs: number): PrepTimer {
  if (timer.status === 'running') return timer;
  const baseSeconds =
    timer.status === 'completed' || timer.remainingSeconds <= 0
      ? timer.durationSeconds
      : timer.remainingSeconds;

  return {
    ...timer,
    status: 'running',
    remainingSeconds: baseSeconds,
    startedAtMs: nowMs,
    endsAtMs: nowMs + baseSeconds * 1000,
  };
}

export function pauseTimer(timer: PrepTimer, nowMs: number): PrepTimer {
  if (timer.status !== 'running') return timer;
  const remaining = computeRemainingSeconds(timer, nowMs);
  if (remaining <= 0) {
    return {
      ...timer,
      status: 'completed',
      remainingSeconds: 0,
      endsAtMs: null,
    };
  }
  return {
    ...timer,
    status: 'paused',
    remainingSeconds: remaining,
    endsAtMs: null,
  };
}

export function resetTimer(timer: PrepTimer): PrepTimer {
  return {
    ...timer,
    status: 'idle',
    remainingSeconds: timer.durationSeconds,
    startedAtMs: null,
    endsAtMs: null,
  };
}

export function addSecondsToTimer(timer: PrepTimer, extraSeconds: number, nowMs: number): PrepTimer {
  const current = computeRemainingSeconds(timer, nowMs);
  const nextRemaining = Math.max(1, current + extraSeconds);

  if (timer.status === 'running') {
    return {
      ...timer,
      durationSeconds: Math.max(timer.durationSeconds, nextRemaining),
      remainingSeconds: nextRemaining,
      endsAtMs: nowMs + nextRemaining * 1000,
    };
  }

  return {
    ...timer,
    status: timer.status === 'completed' ? 'paused' : timer.status,
    durationSeconds: Math.max(timer.durationSeconds, nextRemaining),
    remainingSeconds: nextRemaining,
    endsAtMs: null,
  };
}

export function syncTimersAtTimestamp(
  timers: PrepTimer[],
  nowMs: number
): { timers: PrepTimer[]; newlyCompletedIds: string[] } {
  const newlyCompletedIds: string[] = [];

  const updated = timers.map((timer) => {
    if (timer.status !== 'running') return timer;
    const remaining = computeRemainingSeconds(timer, nowMs);
    if (remaining <= 0) {
      newlyCompletedIds.push(timer.id);
      return {
        ...timer,
        status: 'completed' as const,
        remainingSeconds: 0,
        endsAtMs: null,
      };
    }
    return {
      ...timer,
      remainingSeconds: remaining,
    };
  });

  return { timers: updated, newlyCompletedIds };
}
