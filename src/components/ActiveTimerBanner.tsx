import { BellRing, Pause, Play, Timer } from 'lucide-react';
import { PrepTimer } from '../types';
import { computeRemainingSeconds, formatCountdown } from '../utils/timerUtils';

interface ActiveTimerBannerProps {
  timers: PrepTimer[];
  nowMs: number;
  onOpenTimers: () => void;
  onTogglePause: (id: string) => void;
}

export function ActiveTimerBanner({
  timers,
  nowMs,
  onOpenTimers,
  onTogglePause,
}: ActiveTimerBannerProps) {
  const activeTimers = timers.filter((t) => t.status === 'running' || t.status === 'completed');
  if (activeTimers.length === 0) return null;

  const primary = activeTimers.find((t) => t.status === 'completed') ?? activeTimers[0];
  const remaining = computeRemainingSeconds(primary, nowMs);
  const isCompleted = primary.status === 'completed';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-b px-4 py-2.5 sm:px-6 ${
        isCompleted
          ? 'border-[#D9A74A] bg-[#FEF8EC] text-[#5C3D06] dark:border-[#6B5120] dark:bg-[#271F11] dark:text-[#F4CB7A]'
          : 'border-[#DCE5DC] bg-[#EDF4EE] text-[#163D23] dark:border-[#253A2C] dark:bg-[#17251C] dark:text-[#B9E8C8]'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenTimers}
          className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E]"
        >
          {isCompleted ? (
            <BellRing className="h-4 w-4 shrink-0 text-[#B87D14] dark:text-[#E6B04B]" aria-hidden="true" />
          ) : (
            <Timer className="h-4 w-4 shrink-0 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
          )}
          <span className="truncate text-xs font-semibold sm:text-sm">
            {isCompleted ? `Done: ${primary.label}` : primary.label}
          </span>
          <span className="font-mono text-xs font-semibold tabular-nums sm:text-sm">
            {isCompleted ? '00:00' : formatCountdown(remaining)}
          </span>
          {activeTimers.length > 1 && (
            <span className="hidden text-xs opacity-75 sm:inline">
              · +{activeTimers.length - 1} more
            </span>
          )}
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {!isCompleted && (
            <button
              type="button"
              onClick={() => onTogglePause(primary.id)}
              aria-label={`Pause timer ${primary.label}`}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-current/20 bg-white/70 px-2.5 text-xs font-semibold transition-colors hover:bg-white cursor-pointer dark:bg-[#1D2D22] dark:hover:bg-[#24392A]"
            >
              {primary.status === 'running' ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenTimers}
            className="min-h-[34px] rounded-md px-2.5 text-xs font-semibold underline underline-offset-4 cursor-pointer"
          >
            Open Timers
          </button>
        </div>
      </div>
    </div>
  );
}
