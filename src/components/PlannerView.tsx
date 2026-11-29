import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Clock,
  Copy,
  Plus,
  RefreshCw,
  ShoppingBasket,
} from 'lucide-react';
import { DAY_ORDER, HERO_IMAGE, MEAL_SLOTS } from '../data/recipes';
import {
  DayKey,
  DietaryPreferences,
  MealSlotKey,
  PlanTemplate,
  Recipe,
  WeekKey,
  WeekPlan,
} from '../types';
import {
  countPlannedMeals,
  derivePrepAheadTasks,
  getDietaryConflicts,
} from '../utils/mealPlanner';
import { DietaryFilterBar } from './DietaryFilterBar';

interface PlannerViewProps {
  activeWeek: WeekKey;
  onChangeWeek: (week: WeekKey) => void;
  weekPlan: WeekPlan;
  thisWeekCount: number;
  nextWeekCount: number;
  recipes: Recipe[];
  preferences: DietaryPreferences;
  templates: PlanTemplate[];
  onUpdatePreferences: (next: DietaryPreferences) => void;
  onOpenMealPicker: (day: DayKey, slot: MealSlotKey) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onCopyThisWeekToNext: () => void;
  onSaveTemplate: (name: string) => void;
  onApplyTemplate: (templateId: string) => void;
  onNavigateToGroceries: () => void;
}

export function PlannerView({
  activeWeek,
  onChangeWeek,
  weekPlan,
  thisWeekCount,
  nextWeekCount,
  recipes,
  preferences,
  templates,
  onUpdatePreferences,
  onOpenMealPicker,
  onOpenRecipe,
  onCopyThisWeekToNext,
  onSaveTemplate,
  onApplyTemplate,
  onNavigateToGroceries,
}: PlannerViewProps) {
  const [selectedMobileDay, setSelectedMobileDay] = useState<DayKey>('mon');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const prepAheadTasks = useMemo(
    () => derivePrepAheadTasks(weekPlan, recipes),
    [weekPlan, recipes]
  );

  const plannedCount = useMemo(() => countPlannedMeals(weekPlan), [weekPlan]);

  const showToast = (msg: string) => {
    setStatusFeedback(msg);
    window.setTimeout(() => {
      setStatusFeedback((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleCopyNext = () => {
    onCopyThisWeekToNext();
    showToast('Copied this week’s menu into Next Week.');
  };

  const handleTemplateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = templateName.trim();
    if (!trimmed) return;
    onSaveTemplate(trimmed);
    setTemplateName('');
    setShowTemplateForm(false);
    showToast(`Saved "${trimmed}" for future weeks.`);
  };

  const handleApplyTemplate = (template: PlanTemplate) => {
    onApplyTemplate(template.id);
    showToast(`Applied "${template.name}" to ${activeWeek === 'thisWeek' ? 'This Week' : 'Next Week'}.`);
  };

  const renderDayCard = (day: { key: DayKey; short: string; full: string }) => {
    const meals = weekPlan[day.key];
    return (
      <article
        key={day.key}
        className="flex flex-col rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-5 dark:border-[#2A332D] dark:bg-[#191F1B]"
      >
        <div className="flex items-baseline justify-between border-b border-[#ECEFEA] pb-3 dark:border-[#262F29]">
          <h3 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
            {day.full}
          </h3>
          <span className="font-mono text-xs tabular-nums text-[#545E56] dark:text-[#A3AEA5]">
            {MEAL_SLOTS.filter((s) => Boolean(meals[s.key])).length}/3 meals
          </span>
        </div>

        <div className="mt-3 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
          {MEAL_SLOTS.map((slot) => {
            const recipeId = meals[slot.key];
            const recipe = recipeId ? recipeMap.get(recipeId) : undefined;
            const conflicts = recipe ? getDietaryConflicts(recipe, preferences) : [];

            return (
              <div key={slot.key} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#545E56] dark:text-[#96A298]">
                    {slot.label}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{slot.timeHint}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenMealPicker(day.key, slot.key)}
                    aria-label={
                      recipe
                        ? `Swap ${day.full} ${slot.label}`
                        : `Add meal for ${day.full} ${slot.label}`
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-semibold text-[#1E5631] hover:bg-[#EFF5F0] cursor-pointer whitespace-nowrap dark:text-[#6FD090] dark:hover:bg-[#223228]"
                  >
                    {recipe ? (
                      <>
                        <RefreshCw className="h-3 w-3" aria-hidden="true" />
                        <span>Swap</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>

                {recipe ? (
                  <div className="mt-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="group block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E]"
                    >
                      <p className="text-sm font-semibold text-[#171C18] group-hover:text-[#1E5631] transition-colors dark:text-[#EFF3EF] dark:group-hover:text-[#6FD090]">
                        {recipe.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#545E56] dark:text-[#A3AEA5]">
                        {recipe.region}
                        <span aria-hidden="true"> · </span>
                        {recipe.prepMinutes + recipe.cookMinutes} min
                        <span aria-hidden="true"> · </span>
                        {recipe.spiceLevel}
                      </p>
                    </button>

                    {conflicts.length > 0 && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#9A5B13] dark:text-[#E6B04B]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Dietary notice: {conflicts[0]}</span>
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="mt-1 text-xs italic text-[#7B857D] dark:text-[#7D8980]">
                    Open slot — tap Add to choose a recipe
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Editorial 2-Column Hero Split (items-stretch on lg, clean single primary anchor) */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E8E2] bg-white dark:border-[#2A332D] dark:bg-[#191F1B]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:p-8">
            <div>
              <p className="text-xs font-medium text-[#1E5631] dark:text-[#6FD090]">
                South Indian Family Kitchen Planner
                <span aria-hidden="true"> · </span>
                Auto-saved in session
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-[#171C18] text-balance sm:text-4xl dark:text-[#EFF3EF]">
                Authentic homestyle meals, planned once for the whole week.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#545E56] sm:text-base dark:text-[#B1BCB3]">
                Organize tiffin mornings, sambar lunches, and soaking schedules across Tamil, Kerala,
                Karnataka, and Andhra dishes—then carry the same rotation straight into next week.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onNavigateToGroceries}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E5631] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#174426] active:scale-[0.98] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                <span>Open Weekly Groceries</span>
              </button>

              <button
                type="button"
                onClick={handleCopyNext}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-4 py-2.5 text-sm font-semibold text-[#171C18] transition-colors hover:bg-[#EFF2EE] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy Plan to Next Week</span>
              </button>
            </div>
          </div>

          <div className="relative min-h-[220px] lg:col-span-6 lg:min-h-[300px]">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Traditional South Indian brass spice box, drumstick sambar, crispy dosa on banana leaf, and fresh chutneys"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[220px] items-center justify-center bg-[#EDF2EC] p-6 text-center dark:bg-[#1C271F]">
                <p className="font-display text-lg text-[#1E5631] dark:text-[#6FD090]">
                  Adukkalai · Authentic South Indian Meal Prep
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 text-xs font-medium text-white">
              <span className="truncate">Anjaraipetti · Sambar · Tiffin Prep</span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {plannedCount}/21 meals planned
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Collapsible Dietary Filter Bar */}
      <DietaryFilterBar
        preferences={preferences}
        onUpdatePreferences={onUpdatePreferences}
        compact
      />

      {/* Week Switcher & Template Controls */}
      <section aria-label="Weekly schedule controls" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Week Toggle */}
          <div className="inline-flex w-full items-center gap-1 rounded-xl border border-[#E4E8E2] bg-[#EFF2EE] p-1 sm:w-auto dark:border-[#2A332D] dark:bg-[#161C18]">
            <button
              type="button"
              onClick={() => onChangeWeek('thisWeek')}
              aria-pressed={activeWeek === 'thisWeek'}
              className={`min-h-[42px] flex-1 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer sm:flex-none ${
                activeWeek === 'thisWeek'
                  ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#263029] dark:text-[#EFF3EF]'
                  : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
              }`}
            >
              This Week ({thisWeekCount})
            </button>
            <button
              type="button"
              onClick={() => onChangeWeek('nextWeek')}
              aria-pressed={activeWeek === 'nextWeek'}
              className={`min-h-[42px] flex-1 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer sm:flex-none ${
                activeWeek === 'nextWeek'
                  ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#263029] dark:text-[#EFF3EF]'
                  : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
              }`}
            >
              Next Week ({nextWeekCount})
            </button>
          </div>

          {/* Template & Reuse Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTemplateForm((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDE3DC] bg-white px-3.5 text-xs font-semibold text-[#171C18] hover:bg-[#F4F6F3] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF] dark:hover:bg-[#222A25]"
            >
              <BookmarkPlus className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
              <span>Save Week as Template</span>
            </button>

            {templates.length > 0 && (
              <div className="flex items-center gap-2">
                <label htmlFor="apply-template-select" className="sr-only">
                  Apply saved weekly template
                </label>
                <select
                  id="apply-template-select"
                  defaultValue=""
                  onChange={(e) => {
                    const found = templates.find((t) => t.id === e.target.value);
                    if (found) {
                      handleApplyTemplate(found);
                      e.target.value = '';
                    }
                  }}
                  className="min-h-[42px] rounded-lg border border-[#DDE3DC] bg-white px-3 text-xs font-semibold text-[#171C18] cursor-pointer dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF]"
                >
                  <option value="" disabled>
                    Reuse saved template...
                  </option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {showTemplateForm && (
          <form
            onSubmit={handleTemplateSubmit}
            className="flex flex-col gap-2 rounded-xl border border-[#DCE5DC] bg-white p-4 sm:flex-row sm:items-center dark:border-[#2A332D] dark:bg-[#191F1B]"
          >
            <label
              htmlFor="template-name-input"
              className="text-xs font-semibold text-[#171C18] whitespace-nowrap dark:text-[#EFF3EF]"
            >
              Template name:
            </label>
            <input
              id="template-name-input"
              type="text"
              required
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. School Week Rotation or Festival Week"
              className="min-h-[42px] flex-1 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="min-h-[42px] rounded-lg bg-[#1E5631] px-4 text-xs font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                Save Template
              </button>
              <button
                type="button"
                onClick={() => setShowTemplateForm(false)}
                className="min-h-[42px] rounded-lg border border-[#DDE3DC] px-3 text-xs font-semibold text-[#545E56] hover:bg-[#F4F6F3] cursor-pointer dark:border-[#2F3A33] dark:text-[#A3AEA5] dark:hover:bg-[#222A25]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {statusFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#C6DBC9] bg-[#EDF5EE] px-4 py-3 text-sm font-medium text-[#164023] dark:border-[#2A4A35] dark:bg-[#17281E] dark:text-[#B9E8C8]"
          >
            {statusFeedback}
          </div>
        )}

        {/* Next Week Empty Helper */}
        {activeWeek === 'nextWeek' && plannedCount === 0 && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DCE5DC] bg-white p-5 sm:flex-row sm:items-center dark:border-[#2A332D] dark:bg-[#191F1B]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Next week is ready for your family rotation
              </h2>
              <p className="mt-1 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                Carry over this week’s meals in one tap, or start assigning fresh recipes below.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyNext}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E5631] px-4 text-sm font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
            >
              <span>Copy This Week’s Plan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Main Content Split: 7-Day Planner + Prep-Ahead Soaking Schedule */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Mobile Horizontal Day Selector (Thumb-friendly single-day focus) */}
          <div
            className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar md:hidden"
            role="tablist"
            aria-label="Select day of week"
          >
            {DAY_ORDER.map((day) => {
              const isSelected = selectedMobileDay === day.key;
              const dayCount = MEAL_SLOTS.filter((s) => Boolean(weekPlan[day.key][s.key])).length;
              return (
                <button
                  key={day.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedMobileDay(day.key)}
                  className={`flex min-h-[54px] min-w-[60px] flex-col items-center justify-center rounded-xl border px-3 transition-colors shrink-0 cursor-pointer ${
                    isSelected
                      ? 'border-[#1E5631] bg-[#1E5631] text-white dark:border-[#2B7A46] dark:bg-[#256B3D]'
                      : 'border-[#E4E8E2] bg-white text-[#343C36] dark:border-[#2A332D] dark:bg-[#191F1B] dark:text-[#D5DDD7]'
                  }`}
                >
                  <span className="text-xs font-semibold">{day.short}</span>
                  <span className="mt-0.5 font-mono text-[11px] tabular-nums opacity-80">
                    {dayCount}/3
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Single Active Day Card */}
          <div className="md:hidden">
            {renderDayCard(DAY_ORDER.find((d) => d.key === selectedMobileDay) ?? DAY_ORDER[0])}
          </div>

          {/* Desktop & Tablet Multi-Column Week Grid */}
          <div className="hidden gap-4 md:grid md:grid-cols-2">
            {DAY_ORDER.map((day) => renderDayCard(day))}
          </div>
        </div>

        {/* Right Rail: Soak, Ferment & Batch Prep Schedule */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <div className="flex items-center justify-between gap-2 border-b border-[#ECEFEA] pb-3 dark:border-[#262F29]">
              <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Soak & Batch Prep Ahead
              </h2>
              <Clock className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
            </div>

            {prepAheadTasks.length === 0 ? (
              <p className="mt-4 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                No overnight soaking required for the currently planned meals. Add Masala Dosa,
                Puttu & Kadala, or Pesarattu to see automatic night-before reminders.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
                {prepAheadTasks.map((task) => (
                  <li key={task.id} className="py-3.5 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                      Before {task.dayLabel} {task.mealLabel}
                      <span aria-hidden="true"> · </span>
                      {task.previousDayLabel}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                      {task.recipeTitle}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#545E56] dark:text-[#A3AEA5]">
                      {task.note}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              Weekly Kitchen Summary
            </h2>
            <dl className="mt-4 divide-y divide-[#ECEFEA] text-sm dark:divide-[#262F29]">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#545E56] dark:text-[#A3AEA5]">Planned meals</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                  {plannedCount} / 21
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#545E56] dark:text-[#A3AEA5]">Family serving scale</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                  {preferences.familyServings} people
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-[#545E56] dark:text-[#A3AEA5]">Saved templates</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
                  {templates.length}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
