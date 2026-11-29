import { FormEvent, useState } from 'react';
import { SlidersHorizontal, Users, X } from 'lucide-react';
import { DIETARY_TAG_META } from '../data/recipes';
import { DietaryPreferences, DietaryTag, SpiceLevel } from '../types';

interface DietaryFilterBarProps {
  preferences: DietaryPreferences;
  onUpdatePreferences: (next: DietaryPreferences) => void;
  compact?: boolean;
}

const SPICE_LEVELS: SpiceLevel[] = ['Mild', 'Medium', 'Spiced'];

export function DietaryFilterBar({
  preferences,
  onUpdatePreferences,
  compact = false,
}: DietaryFilterBarProps) {
  const [expanded, setExpanded] = useState(!compact);
  const [excludeInput, setExcludeInput] = useState('');

  const toggleTag = (tag: DietaryTag) => {
    const exists = preferences.activeTags.includes(tag);
    const activeTags = exists
      ? preferences.activeTags.filter((t) => t !== tag)
      : [...preferences.activeTags, tag];
    onUpdatePreferences({ ...preferences, activeTags });
  };

  const handleAddExclusion = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = excludeInput.trim();
    if (!cleaned) return;
    const already = preferences.excludedIngredients.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (!already) {
      onUpdatePreferences({
        ...preferences,
        excludedIngredients: [...preferences.excludedIngredients, cleaned],
      });
    }
    setExcludeInput('');
  };

  const removeExclusion = (itemToRemove: string) => {
    onUpdatePreferences({
      ...preferences,
      excludedIngredients: preferences.excludedIngredients.filter((i) => i !== itemToRemove),
    });
  };

  const resetFilters = () => {
    onUpdatePreferences({
      activeTags: ['vegetarian'],
      excludedIngredients: [],
      familyServings: preferences.familyServings,
      maxSpiceLevel: 'Spiced',
    });
  };

  const activeFilterCount =
    preferences.activeTags.length +
    preferences.excludedIngredients.length +
    (preferences.maxSpiceLevel !== 'Spiced' ? 1 : 0);

  return (
    <section
      aria-label="Family dietary preferences"
      className="rounded-2xl border border-[#E4E8E2] bg-white p-4 sm:p-5 dark:border-[#2A332D] dark:bg-[#191F1B]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-base font-semibold text-[#171C18] dark:text-[#EFF3EF]">
            Family Dietary Preferences
          </h2>
          <span className="text-xs text-[#545E56] dark:text-[#A3AEA5]">
            {preferences.familyServings} servings
            <span aria-hidden="true"> · </span>
            Max heat: {preferences.maxSpiceLevel}
            {preferences.excludedIngredients.length > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                {preferences.excludedIngredients.length} excluded
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {compact && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] px-3 py-2 text-xs font-semibold text-[#171C18] transition-colors hover:bg-[#EFF2EE] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#EFF3EF] dark:hover:bg-[#2A332D]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{expanded ? 'Hide Filters' : `Edit Filters (${activeFilterCount})`}</span>
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-5 border-t border-[#ECEFEA] pt-4 dark:border-[#262F29]">
          {/* Interactive Dietary Preference Filter Buttons */}
          <div>
            <p className="mb-2.5 text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
              Dietary style & kitchen needs (auto-saved to your session)
            </p>
            <div className="flex flex-wrap gap-2">
              {DIETARY_TAG_META.map((tag) => {
                const isActive = preferences.activeTags.includes(tag.key);
                return (
                  <button
                    key={tag.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleTag(tag.key)}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E] ${
                      isActive
                        ? 'border-[#1E5631] bg-[#1E5631] text-white dark:border-[#2B7A46] dark:bg-[#256B3D] dark:text-white'
                        : 'border-[#DDE3DC] bg-[#F8F9F7] text-[#303832] hover:border-[#BFC9BE] hover:bg-[#EFF2EE] dark:border-[#2F3A33] dark:bg-[#222924] dark:text-[#D5DDD7] dark:hover:border-[#3E4C43] dark:hover:bg-[#2A332D]'
                    }`}
                  >
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Servings, Max Spice & Ingredient Exclusions */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Family Serving Size */}
            <div>
              <label
                htmlFor="family-servings-select"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Family Serving Size</span>
              </label>
              <div className="flex items-center gap-1 rounded-lg bg-[#F2F5F1] p-1 dark:bg-[#131815]">
                {[2, 4, 6, 8].map((count) => {
                  const selected = preferences.familyServings === count;
                  return (
                    <button
                      key={count}
                      type="button"
                      onClick={() => onUpdatePreferences({ ...preferences, familyServings: count })}
                      aria-pressed={selected}
                      className={`min-h-[38px] flex-1 rounded-md text-xs font-semibold font-mono tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#27312B] dark:text-[#EFF3EF]'
                          : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
                      }`}
                    >
                      {count}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Max Spice Comfort */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
                Spice Comfort Ceiling
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-[#F2F5F1] p-1 dark:bg-[#131815]">
                {SPICE_LEVELS.map((level) => {
                  const selected = preferences.maxSpiceLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onUpdatePreferences({ ...preferences, maxSpiceLevel: level })}
                      aria-pressed={selected}
                      className={`min-h-[38px] flex-1 rounded-md px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#27312B] dark:text-[#EFF3EF]'
                          : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Excluded Ingredients / Allergens */}
            <div>
              <label
                htmlFor="exclude-ingredient-input"
                className="mb-1.5 block text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]"
              >
                Exclude Ingredient or Allergen
              </label>
              <form onSubmit={handleAddExclusion} className="flex gap-2">
                <input
                  id="exclude-ingredient-input"
                  type="text"
                  value={excludeInput}
                  onChange={(e) => setExcludeInput(e.target.value)}
                  placeholder="e.g. peanuts, brinjal, cashews"
                  className="min-h-[42px] w-full rounded-lg border border-[#DDE3DC] bg-white px-3 text-sm text-[#171C18] placeholder:text-[#8A948C] focus:border-[#1E5631] focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
                />
                <button
                  type="submit"
                  className="min-h-[42px] rounded-lg border border-[#1E5631] px-3.5 text-xs font-semibold text-[#1E5631] transition-colors hover:bg-[#1E5631] hover:text-white cursor-pointer whitespace-nowrap shrink-0 dark:border-[#4BA96B] dark:text-[#6FD090] dark:hover:bg-[#256B3D] dark:hover:text-white"
                >
                  Exclude
                </button>
              </form>
            </div>
          </div>

          {(preferences.excludedIngredients.length > 0 || activeFilterCount > 1) && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEFEA] pt-3 dark:border-[#262F29]">
              <div className="flex flex-wrap items-center gap-2">
                {preferences.excludedIngredients.length > 0 ? (
                  <>
                    <span className="text-xs text-[#545E56] dark:text-[#A3AEA5]">Excluding:</span>
                    {preferences.excludedIngredients.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => removeExclusion(item)}
                        aria-label={`Remove excluded ingredient ${item}`}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#E4D5C7] bg-[#FBF6F1] px-2.5 text-xs font-medium text-[#6C421C] hover:bg-[#F5E9DD] cursor-pointer dark:border-[#5B4527] dark:bg-[#2A2116] dark:text-[#EBC58E] dark:hover:bg-[#362A1B]"
                      >
                        <span>No {item}</span>
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </>
                ) : (
                  <span className="text-xs text-[#545E56] dark:text-[#A3AEA5]">
                    All matching recipes scale automatically for {preferences.familyServings} people.
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#545E56] underline underline-offset-4 hover:text-[#171C18] cursor-pointer dark:text-[#A3AEA5] dark:hover:text-[#EFF3EF]"
              >
                Reset dietary filters
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
