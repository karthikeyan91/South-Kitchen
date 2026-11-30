import { DAY_ORDER, MEAL_SLOTS } from '../data/recipes';
import {
  AggregatedGroceryItem,
  CustomGroceryItem,
  DayKey,
  DietaryPreferences,
  MealSlotKey,
  Recipe,
  RegionName,
  SpiceLevel,
  WeekPlan,
} from '../types';

const SPICE_RANK: Record<SpiceLevel, number> = {
  Mild: 1,
  Medium: 2,
  Spiced: 3,
};

export interface RecipeFilterOptions {
  searchQuery?: string;
  mealType?: MealSlotKey | 'all';
  region?: RegionName | 'all';
}

export interface PrepAheadTask {
  id: string;
  dayKey: DayKey;
  dayLabel: string;
  previousDayLabel: string;
  mealLabel: string;
  recipeId: string;
  recipeTitle: string;
  note: string;
}

export function getDietaryConflicts(recipe: Recipe, preferences: DietaryPreferences): string[] {
  const conflicts: string[] = [];

  for (const tag of preferences.activeTags) {
    if (!recipe.dietaryTags.includes(tag)) {
      if (tag === 'jain') {
        conflicts.push('Contains onion or garlic');
      } else if (tag === 'dairyFree') {
        conflicts.push('Contains ghee or yogurt');
      } else if (tag === 'quickUnder30') {
        conflicts.push(`Takes ${recipe.prepMinutes + recipe.cookMinutes} min`);
      } else {
        conflicts.push(`Not marked ${tag}`);
      }
    }
  }

  if (SPICE_RANK[recipe.spiceLevel] > SPICE_RANK[preferences.maxSpiceLevel]) {
    conflicts.push(`Spice level: ${recipe.spiceLevel}`);
  }

  const normalizedExcluded = preferences.excludedIngredients
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (normalizedExcluded.length > 0) {
    for (const excluded of normalizedExcluded) {
      const matched = recipe.ingredients.find((ing) =>
        ing.name.toLowerCase().includes(excluded)
      );
      if (matched) {
        conflicts.push(`Contains ${matched.name}`);
      }
    }
  }

  return conflicts;
}

export function filterRecipes(
  recipes: Recipe[],
  preferences: DietaryPreferences,
  options: RecipeFilterOptions = {}
): Recipe[] {
  const query = (options.searchQuery ?? '').trim().toLowerCase();
  const mealType = options.mealType ?? 'all';
  const region = options.region ?? 'all';

  return recipes.filter((recipe) => {
    if (mealType !== 'all' && !recipe.mealTypes.includes(mealType)) {
      return false;
    }

    if (region !== 'all' && recipe.region !== region) {
      return false;
    }

    if (query.length > 0) {
      const searchable = [
        recipe.title,
        recipe.localName,
        recipe.region,
        recipe.summary,
        ...recipe.ingredients.map((i) => i.name),
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return getDietaryConflicts(recipe, preferences).length === 0;
  });
}

export function scaleQuantity(amount: number, baseServings: number, targetServings: number): number {
  if (baseServings <= 0 || targetServings <= 0) return amount;
  const scaled = (amount * targetServings) / baseServings;
  return Math.round(scaled * 100) / 100;
}

export function formatQuantity(amount: number): string {
  if (!Number.isFinite(amount)) return '0';
  const whole = Math.floor(amount);
  const frac = Math.round((amount - whole) * 100) / 100;

  const fractionMap: Array<[number, string]> = [
    [0.25, '1/4'],
    [0.33, '1/3'],
    [0.5, '1/2'],
    [0.67, '2/3'],
    [0.75, '3/4'],
  ];

  for (const [val, label] of fractionMap) {
    if (Math.abs(frac - val) <= 0.04) {
      return whole > 0 ? `${whole} ${label}` : label;
    }
  }

  if (Math.abs(frac) < 0.01) {
    return String(whole);
  }

  return Number(amount.toFixed(1)).toString();
}

const SINGULAR_UNIT_MAP: Record<string, string> = {
  cups: 'cup',
  cup: 'cup',
  sprigs: 'sprig',
  sprig: 'sprig',
  stalks: 'stalk',
  stalk: 'stalk',
  pieces: 'piece',
  piece: 'piece',
  bunches: 'bunch',
  bunch: 'bunch',
  inches: 'inch',
  inch: 'inch',
};

const PLURAL_UNIT_MAP: Record<string, string> = {
  cup: 'cups',
  sprig: 'sprigs',
  stalk: 'stalks',
  piece: 'pieces',
  bunch: 'bunches',
  inch: 'inches',
};

function normalizeUnit(unit: string): string {
  const lower = unit.trim().toLowerCase();
  return SINGULAR_UNIT_MAP[lower] ?? lower;
}

function formatUnitDisplay(amount: number, normalizedUnit: string): string {
  if (amount > 1 && PLURAL_UNIT_MAP[normalizedUnit]) {
    return PLURAL_UNIT_MAP[normalizedUnit];
  }
  return normalizedUnit;
}

export function aggregateGroceryList(
  weekPlan: WeekPlan,
  recipes: Recipe[],
  targetServings: number,
  customItems: CustomGroceryItem[],
  checkedMap: Record<string, boolean>
): AggregatedGroceryItem[] {
  const recipeById = new Map<string, Recipe>();
  for (const r of recipes) {
    recipeById.set(r.id, r);
  }

  // First pass: check if an ingredient uses both cup and tbsp so we can unify into cups
  const unitsByIngredient = new Map<string, Set<string>>();
  for (const day of DAY_ORDER) {
    const dayMeals = weekPlan[day.key];
    if (!dayMeals) continue;
    for (const slot of MEAL_SLOTS) {
      const recipeId = dayMeals[slot.key];
      if (!recipeId) continue;
      const recipe = recipeById.get(recipeId);
      if (!recipe) continue;
      for (const ing of recipe.ingredients) {
        const nameKey = ing.name.toLowerCase();
        const normUnit = normalizeUnit(ing.unit);
        const set = unitsByIngredient.get(nameKey) ?? new Set<string>();
        set.add(normUnit);
        unitsByIngredient.set(nameKey, set);
      }
    }
  }

  const merged = new Map<
    string,
    {
      key: string;
      name: string;
      amount: number;
      unit: string;
      aisle: AggregatedGroceryItem['aisle'];
      isPantryStaple: boolean;
      fromRecipes: Set<string>;
    }
  >();

  for (const day of DAY_ORDER) {
    const dayMeals = weekPlan[day.key];
    if (!dayMeals) continue;

    for (const slot of MEAL_SLOTS) {
      const recipeId = dayMeals[slot.key];
      if (!recipeId) continue;
      const recipe = recipeById.get(recipeId);
      if (!recipe) continue;

      for (const ing of recipe.ingredients) {
        const nameKey = ing.name.toLowerCase();
        let normUnit = normalizeUnit(ing.unit);
        let scaled = scaleQuantity(ing.amount, recipe.baseServings, targetServings);

        // Unify tbsp into cup when the same ingredient is also measured in cups
        const seenUnits = unitsByIngredient.get(nameKey);
        if (normUnit === 'tbsp' && seenUnits?.has('cup')) {
          scaled = Math.round((scaled / 16) * 100) / 100;
          normUnit = 'cup';
        }

        const key = `${nameKey}__${normUnit}`;
        const existing = merged.get(key);
        if (existing) {
          existing.amount = Math.round((existing.amount + scaled) * 100) / 100;
          existing.fromRecipes.add(recipe.title);
          existing.isPantryStaple = existing.isPantryStaple && Boolean(ing.isPantryStaple);
        } else {
          merged.set(key, {
            key,
            name: ing.name,
            amount: scaled,
            unit: normUnit,
            aisle: ing.aisle,
            isPantryStaple: Boolean(ing.isPantryStaple),
            fromRecipes: new Set([recipe.title]),
          });
        }
      }
    }
  }

  const items: AggregatedGroceryItem[] = Array.from(merged.values()).map((entry) => ({
    key: entry.key,
    name: entry.name,
    amount: entry.amount,
    unit: entry.unit,
    quantityDisplay: `${formatQuantity(entry.amount)} ${formatUnitDisplay(entry.amount, entry.unit)}`.trim(),
    aisle: entry.aisle,
    checked: Boolean(checkedMap[entry.key]),
    isCustom: false,
    isPantryStaple: entry.isPantryStaple,
    fromRecipes: Array.from(entry.fromRecipes),
  }));

  for (const custom of customItems) {
    const key = `custom__${custom.id}`;
    items.push({
      key,
      name: custom.name,
      amount: null,
      unit: '',
      quantityDisplay: custom.quantityText || '1 item',
      aisle: custom.aisle,
      checked: Boolean(checkedMap[key]),
      isCustom: true,
      isPantryStaple: false,
      fromRecipes: ['Family addition'],
      customId: custom.id,
    });
  }

  return items.sort((a, b) => a.name.localeCompare(b.name));
}

export function derivePrepAheadTasks(weekPlan: WeekPlan, recipes: Recipe[]): PrepAheadTask[] {
  const recipeById = new Map(recipes.map((r) => [r.id, r]));
  const tasks: PrepAheadTask[] = [];
  const seen = new Set<string>();

  DAY_ORDER.forEach((day, index) => {
    const prevDay = DAY_ORDER[(index + DAY_ORDER.length - 1) % DAY_ORDER.length];
    const dayMeals = weekPlan[day.key];
    if (!dayMeals) return;

    for (const slot of MEAL_SLOTS) {
      const recipeId = dayMeals[slot.key];
      if (!recipeId) continue;
      const recipe = recipeById.get(recipeId);
      if (!recipe || !recipe.prepAheadNote) continue;

      const dedupeKey = `${day.key}-${recipe.id}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const isOvernight = (recipe.prepAheadHoursBefore ?? 8) >= 6;

      tasks.push({
        id: dedupeKey,
        dayKey: day.key,
        dayLabel: day.full,
        previousDayLabel: isOvernight ? `Prep ${prevDay.full} night` : `Prep ${day.full} before cooking`,
        mealLabel: slot.label,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        note: recipe.prepAheadNote,
      });
    }
  });

  return tasks;
}

export function copyWeekPlan(source: WeekPlan): WeekPlan {
  return {
    mon: { ...source.mon },
    tue: { ...source.tue },
    wed: { ...source.wed },
    thu: { ...source.thu },
    fri: { ...source.fri },
    sat: { ...source.sat },
    sun: { ...source.sun },
  };
}

export function countPlannedMeals(weekPlan: WeekPlan): number {
  let count = 0;
  for (const day of DAY_ORDER) {
    const meals = weekPlan[day.key];
    if (!meals) continue;
    for (const slot of MEAL_SLOTS) {
      if (meals[slot.key]) count += 1;
    }
  }
  return count;
}

export function formatGroceryListPlainText(
  items: AggregatedGroceryItem[],
  weekLabel: string,
  servings: number
): string {
  const grouped = new Map<string, AggregatedGroceryItem[]>();
  for (const item of items) {
    const list = grouped.get(item.aisle) ?? [];
    list.push(item);
    grouped.set(item.aisle, list);
  }

  const lines: string[] = [`Adukkalai Grocery List — ${weekLabel} (${servings} servings)`, ''];
  for (const [aisle, aisleItems] of grouped.entries()) {
    lines.push(`${aisle}:`);
    for (const item of aisleItems) {
      const mark = item.checked ? '[x]' : '[ ]';
      lines.push(`  ${mark} ${item.name} — ${item.quantityDisplay}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

export type QuickPlanPreset = 'easy30' | 'classic' | 'kidFriendly' | 'jain';

const JS_DAY_TO_KEY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function getTodayDayKey(date: Date = new Date()): DayKey {
  return JS_DAY_TO_KEY[date.getDay()] ?? 'mon';
}

export function buildQuickWeekPlan(
  recipes: Recipe[],
  preferences: DietaryPreferences,
  preset: QuickPlanPreset
): WeekPlan {
  const effectivePrefs: DietaryPreferences = {
    ...preferences,
    activeTags: [...preferences.activeTags],
  };

  if (preset === 'easy30' && !effectivePrefs.activeTags.includes('quickUnder30')) {
    effectivePrefs.activeTags.push('quickUnder30');
  } else if (preset === 'kidFriendly') {
    if (!effectivePrefs.activeTags.includes('kidFriendly')) {
      effectivePrefs.activeTags.push('kidFriendly');
    }
    effectivePrefs.maxSpiceLevel = 'Mild';
  } else if (preset === 'jain' && !effectivePrefs.activeTags.includes('jain')) {
    effectivePrefs.activeTags.push('jain');
  }

  const pickPoolForSlot = (slot: MealSlotKey): Recipe[] => {
    const strictMatch = filterRecipes(recipes, effectivePrefs, { mealType: slot });
    if (strictMatch.length > 0) return strictMatch;

    // Relax only preset tag if user's existing preferences were very narrow
    const userPrefMatch = filterRecipes(recipes, preferences, { mealType: slot });
    if (userPrefMatch.length > 0) return userPrefMatch;

    // Final fallback: any recipe suitable for that meal slot
    const slotAny = recipes.filter((r) => r.mealTypes.includes(slot));
    return slotAny.length > 0 ? slotAny : recipes;
  };

  const pools: Record<MealSlotKey, Recipe[]> = {
    breakfast: pickPoolForSlot('breakfast'),
    lunch: pickPoolForSlot('lunch'),
    dinner: pickPoolForSlot('dinner'),
  };

  const plan: WeekPlan = {
    mon: { breakfast: null, lunch: null, dinner: null },
    tue: { breakfast: null, lunch: null, dinner: null },
    wed: { breakfast: null, lunch: null, dinner: null },
    thu: { breakfast: null, lunch: null, dinner: null },
    fri: { breakfast: null, lunch: null, dinner: null },
    sat: { breakfast: null, lunch: null, dinner: null },
    sun: { breakfast: null, lunch: null, dinner: null },
  };

  const offsets: Record<MealSlotKey, number> = {
    breakfast: 0,
    lunch: 1,
    dinner: 2,
  };

  DAY_ORDER.forEach((day, dayIndex) => {
    const usedToday = new Set<string>();
    for (const slot of MEAL_SLOTS) {
      const pool = pools[slot.key];
      if (pool.length === 0) continue;

      let chosen = pool[(dayIndex + offsets[slot.key]) % pool.length];
      if (usedToday.has(chosen.id) && pool.length > 1) {
        const alternative = pool.find((r) => !usedToday.has(r.id));
        if (alternative) chosen = alternative;
      }
      plan[day.key][slot.key] = chosen.id;
      usedToday.add(chosen.id);
    }
  });

  return plan;
}

