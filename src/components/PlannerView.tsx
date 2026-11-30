import { FormEvent, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Plus,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
  Timer,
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
  getTodayDayKey,
  QuickPlanPreset,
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
  onAutoPlanWeek: (preset: QuickPlanPreset) => void;
  onQuickStartTimer: (label: string, minutes: number, recipeTitle: string) => void;
  onNavigateToGroceries: () => void;
}

const AUTO_PLAN_PRESETS: Array<{
  key: QuickPlanPreset;
  title: string;
  subtitle: string;
}> = [
  {
    key: 'easy30',
    title: 'Quick <30m Week',
    subtitle: 'Fast weeknight tiffin & one-pot meals',
  },
  {
    key: 'classic',
    title: 'Classic South Indian',
    subtitle: 'Balanced Tamil, Kerala, Karnataka & Andhra',
  },
  {
    key: 'kidFriendly',
    title: 'Kid-Friendly Mild',
    subtitle: 'Gentle spice levels & comforting staples',
  },
  {
    key: 'jain',
    title: 'No Onion & Garlic',
    subtitle: 'Satvik & Jain-friendly homestyle dishes',
  },
];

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
  onAutoPlanWeek,
  onQuickStartTimer,
  onNavigateToGroceries,
}: PlannerViewProps) {
  const todayKey = useMemo(() => getTodayDayKey(), []);
  const [selectedMobileDay, setSelectedMobileDay] = useState<DayKey>(todayKey);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [showAutoPlan, setShowAutoPlan] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showAllPrep, setShowAllPrep] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  const recipeMap = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const prepAheadTasks = useMemo(
    () => derivePrepAheadTasks(weekPlan, recipes),
    [weekPlan, recipes]
  );

  const plannedCount = useMemo(() => countPlannedMeals(weekPlan), [weekPlan]);
  const visiblePrepTasks = showAllPrep ? prepAheadTasks : prepAheadTasks.slice(0, 3);

  const showToast = (msg: string) => {
    setStatusFeedback(msg);
    window.setTimeout(() => {
      setStatusFeedback((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleCopyNext = () => {
    onCopyThisWeekToNext();
    showToast('Copied this week’s menu into Next Week.');
  };

  const handleAutoPlan = (preset: QuickPlanPreset, label: string) => {
    onAutoPlanWeek(preset);
    setShowAutoPlan(false);
    showToast(
      `Filled ${activeWeek === 'thisWeek' ? 'This Week' : 'Next Week'} with "${label}".`
    );
  };

  const handleTemplateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = templateName.trim();
    if (!trimmed) return;
    onSaveTemplate(trimmed);
    setTemplateName('');
    setShowTemplates(false);
    showToast(`Saved "${trimmed}" for future weeks.`);
  };

  const handleApplyTemplate = (template: PlanTemplate) => {
    onApplyTemplate(template.id);
    setShowTemplates(false);
    showToast(
      `Applied "${template.name}" to ${activeWeek === 'thisWeek' ? 'This Week' : 'Next Week'}.`
    );
  };

  const renderDayCard = (day: { key: DayKey; short: string; full: string }) => {
    const meals = weekPlan[day.key];
    const isToday = activeWeek === 'thisWeek' && day.key === todayKey;

    return (
      <article
        key={day.key}
        className={`flex flex-col rounded-2xl border bg-white p-4 sm:p-5 dark:bg-[#191F1B] ${
          isToday
            ? 'border-[#1E5631]/45 ring-1 ring-[#1E5631]/15 dark:border-[#499C66]/55 dark:ring-[#499C66]/20'
            : 'border-[#E4E8E2] dark:border-[#2A332D]'
        }`}
      >
        <div className="flex items-baseline justify-between border-b border-[#ECEFEA] pb-3 dark:border-[#262F29]">
          <div className="flex items-baseline gap-2">
            <h3 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
              {day.full}
            </h3>
            {isToday && (
              <span className="text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                Today
              </span>
            )}
          </div>
          <span className="font-mono text-xs tabular-nums text-[#545E56] dark:text-[#A3AEA5]">
            {MEAL_SLOTS.filter((s) => Boolean(meals[s.key])).length}/3 meals
          </span>
        </div>

        <div className="mt-3 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
          {MEAL_SLOTS.map((slot) => {
            const recipeId = meals[slot.key];
            const recipe = recipeId ? recipeMap.get(recipeId) : undefined;
            const conflicts = recipe ? getDietaryConflicts(recipe, preferences) : [];
            const quickStep = recipe?.steps.find((s) => s.timerMinutes);

            return (
              <div key={slot.key} className="py-3 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#545E56] dark:text-[#96A298]">
                    {slot.label}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{slot.timeHint}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    {recipe && quickStep?.timerMinutes && (
                      <button
                        type="button"
                        onClick={() =>
                          onQuickStartTimer(
                            quickStep.timerLabel ?? recipe.title,
                            quickStep.timerMinutes!,
                            recipe.title
                          )
                        }
                        aria-label={`Start ${quickStep.timerMinutes} minute timer for ${recipe.title}`}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-semibold text-[#8A5A08] hover:bg-[#FBF4E4] cursor-pointer whitespace-nowrap dark:text-[#E6B04B] dark:hover:bg-[#292317]"
                      >
                        <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="font-mono tabular-nums">{quickStep.timerMinutes}m</span>
                      </button>
                    )}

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
                </div>

                {recipe ? (
                  <div className="mt-1">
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
    <div className="space-y-5 sm:space-y-6">
      {/* Compact, Action-First Family Kitchen Header (keeps meals immediately visible above the fold) */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E8E2] bg-white dark:border-[#2A332D] dark:bg-[#191F1B]">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-4 sm:p-6 lg:col-span-8">
            <div>
              <p className="text-xs font-medium text-[#1E5631] dark:text-[#6FD090]">
                South Indian Family Kitchen
                <span aria-hidden="true"> · </span>
                Auto-saved in session
              </p>
              <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight tracking-tight text-[#171C18] sm:text-3xl dark:text-[#EFF3EF]">
                Simple weekly meal prep, ready in one tap.
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-[#545E56] dark:text-[#B1BCB3]">
                Pick a quick preset or tap any dish to cook, swap, or start a timer. Your grocery
                list updates automatically for {preferences.familyServings} servings.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setShowAutoPlan((v) => !v);
                  setShowTemplates(false);
                }}
                aria-expanded={showAutoPlan}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E5631] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#174426] active:scale-[0.98] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Auto-Plan Easy Week</span>
              </button>

              <button
                type="button"
                onClick={onNavigateToGroceries}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3.5 py-2 text-sm font-semibold text-[#171C18] transition-colors hover:bg-[#EFF2EE] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
              >
                <ShoppingBasket className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
                <span>Groceries</span>
              </button>

              <button
                type="button"
                onClick={handleCopyNext}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3.5 py-2 text-sm font-semibold text-[#171C18] transition-colors hover:bg-[#EFF2EE] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
              >
                <Copy className="h-4 w-4 text-[#545E56] dark:text-[#A3AEA5]" aria-hidden="true" />
                <span>Copy to Next Week</span>
              </button>
            </div>
          </div>

          <div className="relative hidden min-h-[180px] lg:col-span-4 lg:block">
            {!heroImgFailed ? (
              <img
                src={HERO_IMAGE}
                alt="Traditional South Indian brass spice box, drumstick sambar, crispy dosa on banana leaf, and fresh chutneys"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-[#EDF2EC] p-5 text-center dark:bg-[#1C271F]">
                <p className="font-display text-base text-[#1E5631] dark:text-[#6FD090]">
                  Adukkalai Kitchen
                </p>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
            />
            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs font-medium text-white">
              <span className="truncate">Homestyle Tiffin & Sambar</span>
              <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                {plannedCount}/21 meals
              </span>
            </div>
          </div>
        </div>

        {/* One-Tap Auto-Plan Preset Strip */}
        {showAutoPlan && (
          <div className="border-t border-[#ECEFEA] bg-[#F8F9F7] p-4 sm:px-6 dark:border-[#262F29] dark:bg-[#141A16]">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Choose a style to auto-fill {activeWeek === 'thisWeek' ? 'This Week' : 'Next Week'} in one tap:
              </p>
              <button
                type="button"
                onClick={() => setShowAutoPlan(false)}
                className="text-xs font-semibold text-[#545E56] hover:text-[#171C18] cursor-pointer dark:text-[#A3AEA5] dark:hover:text-[#EFF3EF]"
              >
                Close
              </button>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {AUTO_PLAN_PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handleAutoPlan(preset.key, preset.title)}
                  className="flex flex-col items-start rounded-xl border border-[#DCE3DB] bg-white p-3 text-left transition-colors hover:border-[#1E5631] hover:bg-[#F2F7F3] cursor-pointer dark:border-[#2C3630] dark:bg-[#191F1B] dark:hover:border-[#5CC27E] dark:hover:bg-[#1F2A22]"
                >
                  <span className="text-sm font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                    {preset.title}
                  </span>
                  <span className="mt-0.5 text-xs text-[#545E56] dark:text-[#A3AEA5]">
                    {preset.subtitle}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Streamlined Controls Row: Week Switcher + Collapsible Templates + Compact Dietary Preferences */}
      <section aria-label="Weekly schedule controls" className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex w-full items-center gap-1 rounded-xl border border-[#E4E8E2] bg-[#EFF2EE] p-1 sm:w-auto dark:border-[#2A332D] dark:bg-[#161C18]">
            <button
              type="button"
              onClick={() => onChangeWeek('thisWeek')}
              aria-pressed={activeWeek === 'thisWeek'}
              className={`min-h-[40px] flex-1 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer sm:flex-none ${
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
              className={`min-h-[40px] flex-1 rounded-lg px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer sm:flex-none ${
                activeWeek === 'nextWeek'
                  ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#263029] dark:text-[#EFF3EF]'
                  : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
              }`}
            >
              Next Week ({nextWeekCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowTemplates((v) => !v)}
            aria-expanded={showTemplates}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#DDE3DC] bg-white px-3.5 text-xs font-semibold text-[#171C18] hover:bg-[#F4F6F3] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#191F1B] dark:text-[#EFF3EF] dark:hover:bg-[#222A25]"
          >
            <Bookmark className="h-3.5 w-3.5 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
            <span>Saved Templates ({templates.length})</span>
            {showTemplates ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Collapsible Templates Drawer */}
        {showTemplates && (
          <div className="space-y-3 rounded-xl border border-[#DCE5DC] bg-white p-4 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <form
              onSubmit={handleTemplateSubmit}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <label
                htmlFor="template-name-input"
                className="text-xs font-semibold text-[#171C18] whitespace-nowrap dark:text-[#EFF3EF]"
              >
                Save current week:
              </label>
              <input
                id="template-name-input"
                type="text"
                required
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g. School Week Rotation"
                className="min-h-[40px] flex-1 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-sm text-[#171C18] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
              />
              <button
                type="submit"
                className="min-h-[40px] rounded-lg bg-[#1E5631] px-4 text-xs font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
              >
                Save Template
              </button>
            </form>

            {templates.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEFEA] pt-3 dark:border-[#262F29]">
                <span className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
                  Load saved:
                </span>
                {templates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleApplyTemplate(t)}
                    className="min-h-[36px] rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 text-xs font-semibold text-[#171C18] hover:border-[#1E5631] hover:text-[#1E5631] cursor-pointer dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:border-[#5CC27E] dark:hover:text-[#6FD090]"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <DietaryFilterBar
          preferences={preferences}
          onUpdatePreferences={onUpdatePreferences}
          compact
        />

        {statusFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[#C6DBC9] bg-[#EDF5EE] px-4 py-3 text-sm font-medium text-[#164023] dark:border-[#2A4A35] dark:bg-[#17281E] dark:text-[#B9E8C8]"
          >
            {statusFeedback}
          </div>
        )}

        {activeWeek === 'nextWeek' && plannedCount === 0 && (
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DCE5DC] bg-white p-5 sm:flex-row sm:items-center dark:border-[#2A332D] dark:bg-[#191F1B]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Next week is wide open
              </h2>
              <p className="mt-1 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                Copy this week’s menu in one tap, or use Auto-Plan Easy Week above.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyNext}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1E5631] px-4 text-sm font-semibold text-white hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
            >
              <span>Copy This Week’s Plan</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Main Content Split: 7-Day Planner + Concise Soak & Prep Ahead */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Mobile Horizontal Day Selector (Opens on Today automatically) */}
          <div
            className="mb-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar md:hidden"
            role="tablist"
            aria-label="Select day of week"
          >
            {DAY_ORDER.map((day) => {
              const isSelected = selectedMobileDay === day.key;
              const isToday = activeWeek === 'thisWeek' && day.key === todayKey;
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
                      : isToday
                      ? 'border-[#1E5631]/45 bg-[#EDF5EE] text-[#171C18] dark:border-[#499C66]/55 dark:bg-[#1A291F] dark:text-[#EFF3EF]'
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

        {/* Right Rail: Concise Soak & Prep Ahead */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#E4E8E2] bg-white p-5 dark:border-[#2A332D] dark:bg-[#191F1B]">
            <div className="flex items-center justify-between gap-2 border-b border-[#ECEFEA] pb-3 dark:border-[#262F29]">
              <h2 className="font-display text-lg font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                Soak & Prep Reminders
              </h2>
              <Clock className="h-4 w-4 text-[#1E5631] dark:text-[#6FD090]" aria-hidden="true" />
            </div>

            {prepAheadTasks.length === 0 ? (
              <p className="mt-4 text-sm text-[#545E56] dark:text-[#A3AEA5]">
                No overnight soaking needed for your current menu—everything cooks fresh when you
                are ready.
              </p>
            ) : (
              <>
                <ul className="mt-4 divide-y divide-[#ECEFEA] dark:divide-[#262F29]">
                  {visiblePrepTasks.map((task) => (
                    <li key={task.id} className="py-3 first:pt-0 last:pb-0">
                      <p className="text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                        {task.previousDayLabel}
                        <span aria-hidden="true"> · </span>
                        {task.dayLabel}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#171C18] dark:text-[#EFF3EF]">
                        {task.recipeTitle}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#545E56] dark:text-[#A3AEA5]">
                        {task.note}
                      </p>
                    </li>
                  ))}
                </ul>

                {prepAheadTasks.length > 3 && (
                  <button
                    type="button"
                    onClick={() => setShowAllPrep((v) => !v)}
                    className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center rounded-lg border border-[#E4E8E2] bg-[#F8F9F7] px-3 text-xs font-semibold text-[#1E5631] hover:bg-[#EFF5F0] cursor-pointer dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#6FD090] dark:hover:bg-[#2A332D]"
                  >
                    {showAllPrep
                      ? 'Show fewer reminders'
                      : `Show all ${prepAheadTasks.length} reminders`}
                  </button>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
