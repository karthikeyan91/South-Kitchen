import { useEffect, useState } from 'react';
import { CalendarPlus, Clock, Minus, Plus, Timer, X } from 'lucide-react';
import { DAY_ORDER, MEAL_SLOTS } from '../data/recipes';
import { DayKey, MealSlotKey, Recipe, WeekKey } from '../types';
import { formatQuantity, scaleQuantity } from '../utils/mealPlanner';
import { EditorialDishArt } from './EditorialDishArt';

interface RecipeDetailSheetProps {
  recipe: Recipe | null;
  defaultServings: number;
  activeWeek: WeekKey;
  onClose: () => void;
  onAssignToPlan: (week: WeekKey, day: DayKey, slot: MealSlotKey, recipeId: string) => void;
  onStartStepTimer: (label: string, minutes: number, recipeTitle: string) => void;
}

export function RecipeDetailSheet({
  recipe,
  defaultServings,
  activeWeek,
  onClose,
  onAssignToPlan,
  onStartStepTimer,
}: RecipeDetailSheetProps) {
  const [servings, setServings] = useState(defaultServings);
  const [targetWeek, setTargetWeek] = useState<WeekKey>(activeWeek);
  const [targetDay, setTargetDay] = useState<DayKey>('mon');
  const [targetSlot, setTargetSlot] = useState<MealSlotKey>('lunch');
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!recipe) return;
    setServings(defaultServings);
    setTargetWeek(activeWeek);
    setTargetSlot(recipe.mealTypes[0] ?? 'lunch');
    setImgFailed(false);
    setJustAdded(false);
  }, [recipe, defaultServings, activeWeek]);

  useEffect(() => {
    if (!recipe) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recipe, onClose]);

  if (!recipe) return null;

  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;

  const handlePlanSubmit = () => {
    onAssignToPlan(targetWeek, targetDay, targetSlot, recipe.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl md:rounded-2xl dark:border dark:border-[#2A332D] dark:bg-[#191F1B]">
        {/* Grab handle on mobile */}
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-[#D5DCD4] dark:bg-[#3A453E]" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E8E2] px-5 py-4 sm:px-6 dark:border-[#262F29]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
              {recipe.region}
              <span aria-hidden="true"> · </span>
              {recipe.localName}
              <span aria-hidden="true"> · </span>
              {totalMinutes} min total
              <span aria-hidden="true"> · </span>
              {recipe.spiceLevel}
            </p>
            <h2
              id="recipe-sheet-title"
              className="mt-1 font-display text-2xl font-semibold text-[#171C18] text-balance dark:text-[#EFF3EF]"
            >
              {recipe.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe details"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#E4E8E2] text-[#545E56] hover:bg-[#F4F6F3] hover:text-[#171C18] cursor-pointer dark:border-[#2F3A33] dark:text-[#A3AEA5] dark:hover:bg-[#222A25] dark:hover:text-[#EFF3EF]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-6">
          {/* Media Hero */}
          <div className="overflow-hidden rounded-xl border border-[#E4E8E2] dark:border-[#2A332D]">
            {recipe.image && !imgFailed ? (
              <img
                src={recipe.image}
                alt={recipe.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-52 w-full object-cover sm:h-64"
              />
            ) : (
              <EditorialDishArt
                motif={recipe.artMotif}
                localName={recipe.localName}
                region={recipe.region}
                title={recipe.title}
                className="h-52 w-full sm:h-60"
              />
            )}
          </div>

          <p className="text-sm leading-relaxed text-[#343C36] sm:text-base dark:text-[#CBD4CD]">
            {recipe.summary}
          </p>

          {/* Busy Family Tip & Prep-Ahead Alert */}
          <div className="grid grid-cols-1 gap-4 rounded-xl bg-[#F4F7F3] p-4 sm:grid-cols-2 dark:bg-[#141A16]">
            <div>
              <h3 className="text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                Busy Family Kitchen Tip
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#2C352E] dark:text-[#CBD4CD]">
                {recipe.familyTip}
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                {recipe.prepAheadNote ? 'Advance Soak & Prep' : 'Quick Timing Breakdown'}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#2C352E] dark:text-[#CBD4CD]">
                {recipe.prepAheadNote ??
                  `Prep takes ${recipe.prepMinutes} min and active cooking takes ${recipe.cookMinutes} min—no overnight soaking required.`}
              </p>
            </div>
          </div>

          {/* Scaled Ingredients */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Ingredients
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
                  Scale servings:
                </span>
                <div className="inline-flex items-center rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] dark:border-[#2F3A33] dark:bg-[#131815]">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    aria-label="Decrease recipe servings"
                    className="flex h-10 w-10 items-center justify-center text-[#171C18] hover:bg-[#EAEFEA] cursor-pointer dark:text-[#EFF3EF] dark:hover:bg-[#222A25]"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-[3rem] text-center font-mono text-sm font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                    {servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(12, s + 1))}
                    aria-label="Increase recipe servings"
                    className="flex h-10 w-10 items-center justify-center text-[#171C18] hover:bg-[#EAEFEA] cursor-pointer dark:text-[#EFF3EF] dark:hover:bg-[#222A25]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            <ul className="mt-3 divide-y divide-[#ECEFEA] border-y border-[#ECEFEA] dark:divide-[#262F29] dark:border-[#262F29]">
              {recipe.ingredients.map((ing) => {
                const scaled = scaleQuantity(ing.amount, recipe.baseServings, servings);
                return (
                  <li
                    key={`${ing.name}-${ing.unit}`}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <span className="text-[#171C18] dark:text-[#EFF3EF]">{ing.name}</span>
                    <span className="font-mono text-xs font-medium tabular-nums text-[#545E56] whitespace-nowrap dark:text-[#A3AEA5]">
                      {formatQuantity(scaled)} {ing.unit}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Step-by-Step Instructions with One-Tap Kitchen Timers */}
          <div>
            <h3 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Method & Cooking Timers
            </h3>
            <ol className="mt-3 space-y-4">
              {recipe.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex flex-col gap-2.5 border-b border-[#ECEFEA] pb-4 last:border-b-0 dark:border-[#262F29]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#1E5631] dark:text-[#6FD090]">
                      0{index + 1}.
                    </span>
                    <p className="text-sm leading-relaxed text-[#252C26] dark:text-[#D5DDD7]">
                      {step.instruction}
                    </p>
                  </div>
                  {step.timerMinutes && (
                    <div className="pl-7">
                      <button
                        type="button"
                        onClick={() =>
                          onStartStepTimer(
                            step.timerLabel ?? `Step ${index + 1} — ${recipe.title}`,
                            step.timerMinutes!,
                            recipe.title
                          )
                        }
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D7C49E] bg-[#FDF9F0] px-3.5 py-2 text-xs font-semibold text-[#7A530B] transition-colors hover:bg-[#F9EED7] cursor-pointer whitespace-nowrap dark:border-[#6B5120] dark:bg-[#271F11] dark:text-[#F4CB7A] dark:hover:bg-[#332917]"
                      >
                        <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Start {step.timerMinutes} min timer
                          {step.timerLabel ? ` · ${step.timerLabel}` : ''}
                        </span>
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sticky Bottom Plan Action Bar */}
        <div className="border-t border-[#E4E8E2] bg-[#F8F9F7] px-5 py-4 sm:px-6 dark:border-[#262F29] dark:bg-[#141916]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
              <label className="sr-only" htmlFor="sheet-week-select">
                Week
              </label>
              <select
                id="sheet-week-select"
                value={targetWeek}
                onChange={(e) => setTargetWeek(e.target.value as WeekKey)}
                className="min-h-[44px] rounded-lg border border-[#DDE3DC] bg-white px-2.5 text-xs font-medium text-[#171C18] dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF]"
              >
                <option value="thisWeek">This Week</option>
                <option value="nextWeek">Next Week</option>
              </select>

              <label className="sr-only" htmlFor="sheet-day-select">
                Day
              </label>
              <select
                id="sheet-day-select"
                value={targetDay}
                onChange={(e) => setTargetDay(e.target.value as DayKey)}
                className="min-h-[44px] rounded-lg border border-[#DDE3DC] bg-white px-2.5 text-xs font-medium text-[#171C18] dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF]"
              >
                {DAY_ORDER.map((day) => (
                  <option key={day.key} value={day.key}>
                    {day.full}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="sheet-slot-select">
                Meal Slot
              </label>
              <select
                id="sheet-slot-select"
                value={targetSlot}
                onChange={(e) => setTargetSlot(e.target.value as MealSlotKey)}
                className="min-h-[44px] rounded-lg border border-[#DDE3DC] bg-white px-2.5 text-xs font-medium text-[#171C18] dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF]"
              >
                {MEAL_SLOTS.map((slot) => (
                  <option key={slot.key} value={slot.key}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handlePlanSubmit}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1E5631] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#174426] active:scale-[0.98] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
            >
              {justAdded ? (
                <>
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  <span>Added to Weekly Plan</span>
                </>
              ) : (
                <>
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Add to Meal Plan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
