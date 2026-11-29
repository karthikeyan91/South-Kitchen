import { FormEvent, useState } from 'react';
import { BellRing, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { TIMER_PRESETS } from '../data/recipes';
import { PrepTimer } from '../types';
import { computeRemainingSeconds, formatCountdown } from '../utils/timerUtils';

interface TimersViewProps {
  timers: PrepTimer[];
  nowMs: number;
  onStartPreset: (label: string, durationMinutes: number) => void;
  onToggleRun: (id: string) => void;
  onResetTimer: (id: string) => void;
  onAddMinute: (id: string) => void;
  onDeleteTimer: (id: string) => void;
}

export function TimersView({
  timers,
  nowMs,
  onStartPreset,
  onToggleRun,
  onResetTimer,
  onAddMinute,
  onDeleteTimer,
}: TimersViewProps) {
  const [customLabel, setCustomLabel] = useState('');
  const [customMinutes, setCustomMinutes] = useState('10');
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const label = customLabel.trim();
    const mins = Number(customMinutes);

    if (!label) {
      setFormError('Please name your kitchen timer (e.g. Rasam Froth).');
      return;
    }
    if (!Number.isFinite(mins) || mins <= 0 || mins > 720) {
      setFormError('Enter a duration between 1 and 720 minutes.');
      return;
    }

    setFormError(null);
    onStartPreset(label, mins);
    setCustomLabel('');
    setCustomMinutes('10');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[#171C18] dark:text-[#EFF3EF]">
          Kitchen Prep Timers
        </h1>
        <p className="mt-1 text-sm text-[#545E56] dark:text-[#A3AEA5]">
          Run multiple timers simultaneously for dal pressure cooking, idli steaming, tempering, and
          soaking—timers stay accurate across tabs and reloads.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Active Timers Deck */}
        <section aria-label="Active kitchen timers" className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Active Timers ({timers.length})
            </h2>
          </div>

          {timers.length === 0 ? (
            <div className="rounded-2xl border border-[#E4E8E2] bg-white p-8 text-center dark:border-[#2A332D] dark:bg-[#191F1B]">
              <p className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                No timers running right now
              </p>
              <p className="mt-1.5 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                Launch a South Indian kitchen preset on the right or tap any cooking step inside a
                recipe.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {timers.map((timer) => {
                const remaining = computeRemainingSeconds(timer, nowMs);
                const progressPct =
                  timer.durationSeconds > 0
                    ? Math.min(
                        100,
                        Math.max(0, ((timer.durationSeconds - remaining) / timer.durationSeconds) * 100)
                      )
                    : 100;
                const isDone = timer.status === 'completed';
                const isRunning = timer.status === 'running';

                return (
                  <article
                    key={timer.id}
                    className={`rounded-2xl border p-5 transition-colors ${
                      isDone
                        ? 'border-[#D9A74A] bg-[#FEF8EC] dark:border-[#6B5120] dark:bg-[#271F11]'
                        : 'border-[#E4E8E2] bg-white dark:border-[#2A332D] dark:bg-[#191F1B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
                          {timer.recipeTitle ? `${timer.recipeTitle} · ` : ''}
                          {isDone
                            ? 'Completed — ready to check stove'
                            : isRunning
                            ? 'Running'
                            : timer.status === 'paused'
                            ? 'Paused'
                            : 'Ready'}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                          {timer.label}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2">
                        {isDone && (
                          <BellRing className="h-5 w-5 text-[#B87D14] dark:text-[#E6B04B]" aria-hidden="true" />
                        )}
                        <span
                          className={`font-mono text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl ${
                            isDone
                              ? 'text-[#8C5B04] dark:text-[#F4CB7A]'
                              : 'text-[#171C18] dark:text-[#EFF3EF]'
                          }`}
                        >
                          {formatCountdown(remaining)}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div
                      className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#E9EDE8] dark:bg-[#27302A]"
                      role="progressbar"
                      aria-valuenow={Math.round(progressPct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${timer.label} progress`}
                    >
                      <div
                        className={`h-full transition-all duration-300 ${
                          isDone
                            ? 'bg-[#B87D14] dark:bg-[#E6B04B]'
                            : 'bg-[#1E5631] dark:bg-[#5CC27E]'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    {/* Controls */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleRun(timer.id)}
                          aria-label={`${isRunning ? 'Pause' : 'Start'} ${timer.label}`}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1E5631] px-4 text-xs font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
                        >
                          {isRunning ? (
                            <>
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Pause</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isDone ? 'Restart' : 'Resume'}</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onAddMinute(timer.id)}
                          aria-label={`Add 1 minute to ${timer.label}`}
                          className="min-h-[42px] rounded-lg border border-[#DDE3DC] bg-white px-3 text-xs font-semibold text-[#171C18] hover:bg-[#F4F6F3] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
                        >
                          +1 min
                        </button>

                        <button
                          type="button"
                          onClick={() => onResetTimer(timer.id)}
                          aria-label={`Reset ${timer.label}`}
                          className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-[#DDE3DC] bg-white px-3 text-xs font-semibold text-[#545E56] hover:bg-[#F4F6F3] hover:text-[#171C18] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#A3AEA5] dark:hover:bg-[#2A332D] dark:hover:text-[#EFF3EF]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Reset</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteTimer(timer.id)}
                        aria-label={`Remove timer ${timer.label}`}
                        className="flex h-11 w-11 items-center justify-center rounded-lg text-[#7A847C] hover:bg-[#FDF2F2] hover:text-[#9E2A2B] cursor-pointer dark:text-[#8E9B91] dark:hover:bg-[#2B1A1B] dark:hover:text-[#F08C8D]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: South Indian Kitchen Presets + Custom Timer */}
        <aside className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              South Indian Prep Presets
            </h2>
            <p className="mt-1 text-xs text-[#545E56] dark:text-[#A3AEA5]">
              Tap any staple timing to start counting down immediately.
            </p>

            <div className="mt-4 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
              {TIMER_PRESETS.map((preset) => (
                <div
                  key={preset.label}
                  className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                      {preset.label}
                    </p>
                    <p className="text-xs text-[#545E56] dark:text-[#A3AEA5]">{preset.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartPreset(preset.label, preset.durationMinutes)}
                    aria-label={`Start ${preset.label} for ${preset.durationMinutes} minutes`}
                    className="inline-flex min-h-[42px] min-w-[92px] items-center justify-center rounded-lg border border-[#1E5631] px-3 text-xs font-semibold font-mono tabular-nums text-[#1E5631] transition-colors hover:bg-[#1E5631] hover:text-white cursor-pointer whitespace-nowrap shrink-0 dark:border-[#4BA96B] dark:text-[#6FD090] dark:hover:bg-[#256B3D] dark:hover:text-white"
                  >
                    {preset.durationMinutes >= 60
                      ? `${preset.durationMinutes / 60}h`
                      : `${preset.durationMinutes}m`}{' '}
                    Start
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Create Custom Timer
            </h2>

            <form onSubmit={handleCreateCustom} noValidate className="mt-4 space-y-3.5">
              <div>
                <label
                  htmlFor="custom-timer-label"
                  className="mb-1 block text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]"
                >
                  Dish or prep step
                </label>
                <input
                  id="custom-timer-label"
                  type="text"
                  value={customLabel}
                  onChange={(e) => {
                    setCustomLabel(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="e.g. Simmer Sambar Tamarind"
                  className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
                />
              </div>

              <div>
                <label
                  htmlFor="custom-timer-minutes"
                  className="mb-1 block text-xs font-semibold text-[#303832] dark:text-[#CBD4CD]"
                >
                  Duration (minutes)
                </label>
                <input
                  id="custom-timer-minutes"
                  type="number"
                  min={1}
                  max={720}
                  value={customMinutes}
                  onChange={(e) => {
                    setCustomMinutes(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 font-mono text-sm tabular-nums text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:focus:border-[#5CC27E]"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-[#9E2A2B] dark:text-[#F08C8D]">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1E5631] px-4 text-sm font-semibold text-white hover:bg-[#174426] cursor-pointer dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Start Custom Timer</span>
              </button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
