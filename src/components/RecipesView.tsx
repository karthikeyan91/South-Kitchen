import { useMemo, useState } from 'react';
import { CalendarPlus, Search, Timer } from 'lucide-react';
import { DietaryPreferences, MealSlotKey, Recipe, RegionName } from '../types';
import { filterRecipes } from '../utils/mealPlanner';
import { DietaryFilterBar } from './DietaryFilterBar';
import { EditorialDishArt } from './EditorialDishArt';

interface RecipesViewProps {
  recipes: Recipe[];
  preferences: DietaryPreferences;
  onUpdatePreferences: (next: DietaryPreferences) => void;
  onOpenRecipe: (recipe: Recipe) => void;
  onQuickStartTimer: (label: string, minutes: number, recipeTitle: string) => void;
}

const REGIONS: Array<RegionName | 'all'> = [
  'all',
  'Tamil Nadu',
  'Kerala',
  'Karnataka',
  'Andhra',
  'Pan-South',
];

const MEAL_FILTERS: Array<{ key: MealSlotKey | 'all'; label: string }> = [
  { key: 'all', label: 'All Meals' },
  { key: 'breakfast', label: 'Breakfast / Tiffin' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
];

export function RecipesView({
  recipes,
  preferences,
  onUpdatePreferences,
  onOpenRecipe,
  onQuickStartTimer,
}: RecipesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<RegionName | 'all'>('all');
  const [mealFilter, setMealFilter] = useState<MealSlotKey | 'all'>('all');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredRecipes = useMemo(
    () =>
      filterRecipes(recipes, preferences, {
        searchQuery,
        mealType: mealFilter,
        region: regionFilter,
      }),
    [recipes, preferences, searchQuery, mealFilter, regionFilter]
  );

  const handleClearSearchAndFilters = () => {
    setSearchQuery('');
    setRegionFilter('all');
    setMealFilter('all');
    onUpdatePreferences({
      ...preferences,
      activeTags: ['vegetarian'],
      excludedIngredients: [],
      maxSpiceLevel: 'Spiced',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#171C18] dark:text-[#EFF3EF]">
            Authentic South Indian Recipes
          </h1>
          <p className="mt-1 text-sm text-[#545E56] dark:text-[#A3AEA5]">
            Regional family staples scaled for{' '}
            <span className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
              {preferences.familyServings}
            </span>{' '}
            servings with built-in cooking timers and busy-weeknight prep notes.
          </p>
        </div>
        <p className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
          Showing{' '}
          <span className="font-mono font-semibold tabular-nums text-[#171C18] dark:text-[#EFF3EF]">
            {filteredRecipes.length}
          </span>{' '}
          of {recipes.length} recipes
        </p>
      </div>

      {/* Compact Collapsible Dietary Preference Filter Bar */}
      <DietaryFilterBar
        preferences={preferences}
        onUpdatePreferences={onUpdatePreferences}
        compact
      />

      {/* Search, Meal Type, and Region Filter Controls */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E4E8E2] bg-white p-4 md:flex-row md:items-center md:justify-between dark:border-[#2A332D] dark:bg-[#191F1B]">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A847C] dark:text-[#7F8B82]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by dish, regional name, or ingredient (e.g. drumstick, moong, rasam)..."
            aria-label="Search authentic South Indian recipes"
            className="min-h-[44px] w-full rounded-lg border border-[#DDE3DC] bg-[#F8F9F7] pl-10 pr-4 text-sm text-[#171C18] placeholder:text-[#7A847C] focus:border-[#1E5631] focus:bg-white focus:outline-none dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF] dark:placeholder:text-[#6E7A71] dark:focus:border-[#5CC27E]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg bg-[#F2F5F1] p-1 dark:bg-[#131815]">
            {MEAL_FILTERS.map((mf) => {
              const active = mealFilter === mf.key;
              return (
                <button
                  key={mf.key}
                  type="button"
                  onClick={() => setMealFilter(mf.key)}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-md px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#171C18] shadow-xs dark:bg-[#27312B] dark:text-[#EFF3EF]'
                      : 'text-[#545E56] hover:text-[#171C18] dark:text-[#96A298] dark:hover:text-[#EFF3EF]'
                  }`}
                >
                  {mf.label}
                </button>
              );
            })}
          </div>

          <label htmlFor="region-filter-select" className="sr-only">
            Filter by South Indian region
          </label>
          <select
            id="region-filter-select"
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value as RegionName | 'all')}
            className="min-h-[44px] rounded-lg border border-[#DDE3DC] bg-white px-3 text-xs font-semibold text-[#171C18] cursor-pointer dark:border-[#2F3A33] dark:bg-[#131815] dark:text-[#EFF3EF]"
          >
            {REGIONS.map((region) => (
              <option key={region} value={region}>
                {region === 'all' ? 'All Regions' : region}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="rounded-2xl border border-[#E4E8E2] bg-white p-10 text-center dark:border-[#2A332D] dark:bg-[#191F1B]">
          <h2 className="font-display text-xl font-semibold text-[#171C18] dark:text-[#EFF3EF]">
            No recipes match all active filters
          </h2>
          <p className="mt-2 text-sm text-[#545E56] dark:text-[#A3AEA5]">
            Try relaxing a dietary tag, raising the spice ceiling, or removing an excluded ingredient.
          </p>
          <button
            type="button"
            onClick={handleClearSearchAndFilters}
            className="mt-4 min-h-[44px] rounded-lg bg-[#1E5631] px-5 text-sm font-semibold text-white hover:bg-[#174426] cursor-pointer dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
          >
            Reset all recipe filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecipes.map((recipe) => {
            const totalTime = recipe.prepMinutes + recipe.cookMinutes;
            const firstTimedStep = recipe.steps.find((s) => s.timerMinutes);
            const showPhoto = Boolean(recipe.image) && !brokenImages[recipe.id];

            return (
              <article
                key={recipe.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E8E2] bg-white transition-transform duration-200 hover:-translate-y-0.5 dark:border-[#2A332D] dark:bg-[#191F1B]"
              >
                <button
                  type="button"
                  onClick={() => onOpenRecipe(recipe)}
                  aria-label={`Open full recipe for ${recipe.title}`}
                  className="block aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E5631] dark:focus-visible:outline-[#5CC27E]"
                >
                  {showPhoto ? (
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [recipe.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  ) : (
                    <EditorialDishArt
                      motif={recipe.artMotif}
                      localName={recipe.localName}
                      region={recipe.region}
                      title={recipe.title}
                      className="h-full w-full"
                    />
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    {/* Clean Unboxed Metadata Line (Zero-Pill Rule) */}
                    <p className="text-xs font-medium text-[#545E56] dark:text-[#A3AEA5]">
                      {recipe.region}
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{totalTime} min</span>
                      <span aria-hidden="true"> · </span>
                      {recipe.spiceLevel}
                      {recipe.dietaryTags.includes('jain') && (
                        <>
                          <span aria-hidden="true"> · </span>
                          No Onion-Garlic
                        </>
                      )}
                    </p>

                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="mt-1.5 block text-left cursor-pointer"
                    >
                      <h2 className="font-display text-xl font-semibold leading-snug text-[#171C18] hover:text-[#1E5631] transition-colors dark:text-[#EFF3EF] dark:hover:text-[#6FD090]">
                        {recipe.title}
                      </h2>
                    </button>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#545E56] dark:text-[#B1BCB3]">
                      {recipe.summary}
                    </p>

                    {recipe.prepAheadNote && (
                      <p className="mt-3 text-xs font-medium text-[#7A530B] dark:text-[#E6B04B]">
                        Prep ahead: {recipe.prepAheadNote}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#ECEFEA] pt-4 dark:border-[#262F29]">
                    <button
                      type="button"
                      onClick={() => onOpenRecipe(recipe)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#1E5631] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#174426] cursor-pointer whitespace-nowrap dark:bg-[#256B3D] dark:hover:bg-[#2D7E49]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>View & Plan</span>
                    </button>

                    {firstTimedStep && firstTimedStep.timerMinutes && (
                      <button
                        type="button"
                        onClick={() =>
                          onQuickStartTimer(
                            firstTimedStep.timerLabel ?? recipe.title,
                            firstTimedStep.timerMinutes!,
                            recipe.title
                          )
                        }
                        aria-label={`Start ${firstTimedStep.timerMinutes} minute timer for ${recipe.title}`}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDE3DC] px-3 text-xs font-semibold text-[#303832] transition-colors hover:bg-[#F4F6F3] cursor-pointer whitespace-nowrap dark:border-[#2F3A33] dark:text-[#D5DDD7] dark:hover:bg-[#222A25]"
                      >
                        <Timer className="h-3.5 w-3.5 text-[#B87D14] dark:text-[#E6B04B]" aria-hidden="true" />
                        <span>{firstTimedStep.timerMinutes}m Timer</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
