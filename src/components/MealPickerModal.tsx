import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { DAY_ORDER, MEAL_SLOTS } from '../data/recipes';
import { DayKey, DietaryPreferences, MealSlotKey, Recipe } from '../types';
import { filterRecipes, getDietaryConflicts } from '../utils/mealPlanner';

interface MealPickerModalProps {
  isOpen: boolean;
  dayKey: DayKey;
  slotKey: MealSlotKey;
  currentRecipeId: string | null;
  recipes: Recipe[];
  preferences: DietaryPreferences;
  onSelectRecipe: (recipeId: string) => void;
  onClearSlot: () => void;
  onClose: () => void;
}

export function MealPickerModal({
  isOpen,
  dayKey,
  slotKey,
  currentRecipeId,
  recipes,
  preferences,
  onSelectRecipe,
  onClearSlot,
  onClose,
}: MealPickerModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllIgnoringFilters, setShowAllIgnoringFilters] = useState(false);

  const dayName = DAY_ORDER.find((d) => d.key === dayKey)?.full ?? dayKey;
  const slotName = MEAL_SLOTS.find((s) => s.key === slotKey)?.label ?? slotKey;

  const matchingRecipes = useMemo(() => {
    if (showAllIgnoringFilters) {
      const q = searchQuery.trim().toLowerCase();
      return recipes.filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.region.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
      );
    }
    return filterRecipes(recipes, preferences, { searchQuery });
  }, [recipes, preferences, searchQuery, showAllIgnoringFilters]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-[2px] md:items-center md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="meal-picker-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[86vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-xl md:rounded-2xl dark:border dark:border-[#2A332D] dark:bg-[#191F1B]">
        <div className="flex justify-center pt-3 md:hidden" aria-hidden="true">
          <div className="h-1.5 w-10 rounded-full bg-[#D5DCD4] dark:bg-[#3A453E]" />
        </div>

        <div className="flex items-start justify-between gap-4 border-b border-[#E4E8E2] px-5 py-4 dark:border-[#262F29]">
          <div>
            <p className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
              Choose recipe for slot
            </p>
            <h2
              id="meal-picker-title"
              className="mt-0.5 font-display text-xl font-semibold text-[#171C18] dark:text-[#EFF3EF]"
            >
              {dayName} · {slotName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close meal picker"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E4E8E2] text-[#545E56] hover:bg-[#F4F6F3] cursor-pointer dark:border-[#2F3A33] dark:text-[#A3AEA5] dark:hover:bg-[#222A25]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-[#ECEFEA] px-5 py-3 space-y-3 dark:border-[#262F29]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A847C] dark:text-[#7F8B82]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dosa, sambar, pongal, avial..."
              aria-label="Search South Indian recipes"
              className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] pl-9 pr-3 text-sm text-[#171C18] placeholder:text-[#7A847C] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#545E56] dark:text-[#A3AEA5]">
              Showing <span className="font-mono font-semibold tabular-nums">{matchingRecipes.length}</span>{' '}
              {showAllIgnoringFilters ? 'total recipes' : 'diet-matched recipes'}
            </span>
            <button
              type="button"
              onClick={() => setShowAllIgnoringFilters((v) => !v)}
              className="font-semibold text-[#1E5631] underline underline-offset-4 cursor-pointer dark:text-[#6FD090]"
            >
              {showAllIgnoringFilters ? 'Apply dietary filters' : 'Show all recipes'}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#ECEFEA] px-5 dark:divide-[#262F29]">
          {matchingRecipes.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#171C18] dark:text-[#EFF3EF]">
                No recipes match your current dietary filters and search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowAllIgnoringFilters(true);
                }}
                className="mt-3 min-h-[40px] rounded-lg border border-[#DDE3DC] px-4 text-xs font-semibold text-[#1E5631] hover:bg-[#F4F7F3] cursor-pointer dark:border-[#2F3A33] dark:text-[#6FD090] dark:hover:bg-[#222A25]"
              >
                Show all 12 recipes
              </button>
            </div>
          ) : (
            matchingRecipes.map((recipe) => {
              const isSelected = recipe.id === currentRecipeId;
              const conflicts = getDietaryConflicts(recipe, preferences);
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => {
                    onSelectRecipe(recipe.id);
                    onClose();
                  }}
                  className="flex w-full min-h-[68px] items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[#F8FAF7] cursor-pointer dark:hover:bg-[#202722]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171C18] truncate dark:text-[#EFF3EF]">
                      {recipe.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#545E56] dark:text-[#A3AEA5]">
                      {recipe.region}
                      <span aria-hidden="true"> · </span>
                      {recipe.prepMinutes + recipe.cookMinutes} min
                      <span aria-hidden="true"> · </span>
                      {recipe.spiceLevel}
                    </p>
                    {conflicts.length > 0 && (
                      <p className="mt-1 text-xs font-medium text-[#9A5B13] dark:text-[#E6B04B]">
                        Note: {conflicts[0]}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0">
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Planned
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#1E5631] dark:text-[#6FD090]">
                        Select
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {currentRecipeId && (
          <div className="border-t border-[#E4E8E2] bg-[#F8F9F7] px-5 py-3 flex justify-between items-center dark:border-[#262F29] dark:bg-[#141916]">
            <span className="text-xs text-[#545E56] dark:text-[#A3AEA5]">
              Want to leave this slot open?
            </span>
            <button
              type="button"
              onClick={() => {
                onClearSlot();
                onClose();
              }}
              className="min-h-[40px] rounded-lg px-3 text-xs font-semibold text-[#9E2A2B] hover:bg-[#FDF2F2] cursor-pointer dark:text-[#F08C8D] dark:hover:bg-[#2B1A1B]"
            >
              Clear meal slot
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
