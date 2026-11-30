import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_THIS_WEEK_PLAN, EMPTY_WEEK_PLAN, SOUTH_INDIAN_RECIPES } from '../data/recipes';
import {
  aggregateGroceryList,
  buildQuickWeekPlan,
  copyWeekPlan,
  countPlannedMeals,
  derivePrepAheadTasks,
  filterRecipes,
  formatQuantity,
  getDietaryConflicts,
  getTodayDayKey,
  scaleQuantity,
} from './mealPlanner';
import { DietaryPreferences } from '../types';

const basePrefs: DietaryPreferences = {
  activeTags: ['vegetarian'],
  excludedIngredients: [],
  familyServings: 4,
  maxSpiceLevel: 'Spiced',
};

test('filterRecipes respects Jain (No Onion & Garlic) preference', () => {
  const jainPrefs: DietaryPreferences = {
    ...basePrefs,
    activeTags: ['vegetarian', 'jain'],
  };
  const filtered = filterRecipes(SOUTH_INDIAN_RECIPES, jainPrefs);
  assert.ok(filtered.length >= 5, 'Should return multiple authentic Jain-friendly recipes');
  assert.ok(
    filtered.every((r) => !r.containsOnionGarlic && r.dietaryTags.includes('jain')),
    'Every filtered recipe must be onion/garlic free'
  );
  assert.equal(
    filtered.some((r) => r.id === 'masala-dosa'),
    false,
    'Masala dosa with onions must be excluded'
  );
});

test('filterRecipes respects custom excluded ingredients and max spice level', () => {
  const kidPrefs: DietaryPreferences = {
    activeTags: ['vegetarian'],
    excludedIngredients: ['peanuts', 'drumsticks'],
    familyServings: 4,
    maxSpiceLevel: 'Mild',
  };
  const filtered = filterRecipes(SOUTH_INDIAN_RECIPES, kidPrefs);
  assert.equal(
    filtered.some((r) => r.id === 'lemon-chitranna'),
    false,
    'Lemon Chitranna contains peanuts and must be excluded'
  );
  assert.equal(
    filtered.some((r) => r.id === 'drumstick-sambar'),
    false,
    'Drumstick Sambar contains drumsticks and is Medium spice'
  );
  assert.ok(filtered.every((r) => r.spiceLevel === 'Mild'));
});

test('getDietaryConflicts reports clear human-readable conflicts', () => {
  const sambar = SOUTH_INDIAN_RECIPES.find((r) => r.id === 'drumstick-sambar')!;
  const conflicts = getDietaryConflicts(sambar, {
    activeTags: ['jain'],
    excludedIngredients: ['drumstick'],
    familyServings: 4,
    maxSpiceLevel: 'Mild',
  });
  assert.ok(conflicts.some((c) => c.includes('onion or garlic')));
  assert.ok(conflicts.some((c) => c.includes('Spice level')));
  assert.ok(conflicts.some((c) => c.toLowerCase().includes('drumstick')));
});

test('scaleQuantity and formatQuantity produce clean culinary measurements', () => {
  assert.equal(scaleQuantity(1, 4, 6), 1.5);
  assert.equal(scaleQuantity(0.5, 4, 2), 0.25);
  assert.equal(formatQuantity(1.5), '1 1/2');
  assert.equal(formatQuantity(0.25), '1/4');
  assert.equal(formatQuantity(2), '2');
});

test('aggregateGroceryList merges duplicate ingredients and scales by family servings', () => {
  const customPlan = copyWeekPlan(EMPTY_WEEK_PLAN);
  // Both drumstick-sambar (1 cup toor dal) and bisi-bele-bath (0.5 cup toor dal) at base 4 servings
  customPlan.mon.lunch = 'drumstick-sambar';
  customPlan.tue.lunch = 'bisi-bele-bath';

  // Scale to 8 servings (2x): 2 + 1 = 3 cups toor dal
  const list = aggregateGroceryList(
    customPlan,
    SOUTH_INDIAN_RECIPES,
    8,
    [{ id: 'c1', name: 'Filter Coffee Powder', quantityText: '250g pack', aisle: 'Custom Family Items' }],
    { 'toor dal (split pigeon peas)__cup': true }
  );

  const toorDal = list.find((item) => item.name.startsWith('Toor Dal'));
  assert.ok(toorDal, 'Toor dal should be aggregated');
  assert.equal(toorDal.amount, 3);
  assert.equal(toorDal.quantityDisplay, '3 cups');
  assert.equal(toorDal.checked, true);
  assert.equal(toorDal.fromRecipes.length, 2);

  const coffee = list.find((item) => item.isCustom);
  assert.ok(coffee);
  assert.equal(coffee.name, 'Filter Coffee Powder');
});

test('aggregateGroceryList merges singular/plural units and tbsp+cup into one row per ingredient', () => {
  const list = aggregateGroceryList(
    DEFAULT_THIS_WEEK_PLAN,
    SOUTH_INDIAN_RECIPES,
    4,
    [],
    {}
  );
  const coconutRows = list.filter((i) => i.name === 'Fresh Grated Coconut');
  const cashewRows = list.filter((i) => i.name === 'Raw Whole Cashews');
  const curryLeafRows = list.filter((i) => i.name === 'Fresh Curry Leaves');

  assert.equal(coconutRows.length, 1, 'Fresh Grated Coconut must merge cup & cups into 1 row');
  assert.equal(cashewRows.length, 1, 'Raw Whole Cashews must merge cup & tbsp into 1 row');
  assert.equal(curryLeafRows.length, 1, 'Fresh Curry Leaves must merge sprig & sprigs into 1 row');
});

test('derivePrepAheadTasks surfaces soaking and fermentation reminders for planned meals', () => {
  const tasks = derivePrepAheadTasks(DEFAULT_THIS_WEEK_PLAN, SOUTH_INDIAN_RECIPES);
  assert.ok(tasks.length > 0, 'Default week plan should produce prep-ahead tasks');
  assert.ok(tasks.some((t) => t.recipeId === 'puttu-kadala'));
  assert.ok(tasks.some((t) => t.recipeId === 'pesarattu-upma'));
});

test('copyWeekPlan clones independently without mutating source', () => {
  const clone = copyWeekPlan(DEFAULT_THIS_WEEK_PLAN);
  clone.mon.breakfast = null;
  assert.equal(DEFAULT_THIS_WEEK_PLAN.mon.breakfast, 'soft-idli-sambar');
  assert.equal(countPlannedMeals(clone), countPlannedMeals(DEFAULT_THIS_WEEK_PLAN) - 1);
});

test('buildQuickWeekPlan fills all 21 slots respecting preset dietary goals', () => {
  const quickPlan = buildQuickWeekPlan(SOUTH_INDIAN_RECIPES, basePrefs, 'easy30');
  assert.equal(countPlannedMeals(quickPlan), 21);

  const recipeById = new Map(SOUTH_INDIAN_RECIPES.map((r) => [r.id, r]));
  for (const dayMeals of Object.values(quickPlan)) {
    for (const id of Object.values(dayMeals)) {
      const recipe = id ? recipeById.get(id) : null;
      assert.ok(recipe, 'Planned recipe must exist');
      assert.ok(
        recipe.dietaryTags.includes('quickUnder30'),
        `Quick week preset should select quickUnder30 recipes, got ${recipe.title}`
      );
    }
  }

  const jainPlan = buildQuickWeekPlan(SOUTH_INDIAN_RECIPES, basePrefs, 'jain');
  assert.equal(countPlannedMeals(jainPlan), 21);
  for (const dayMeals of Object.values(jainPlan)) {
    for (const id of Object.values(dayMeals)) {
      const recipe = id ? recipeById.get(id) : null;
      assert.ok(recipe && !recipe.containsOnionGarlic, 'Jain preset must avoid onion and garlic');
    }
  }
});

test('getTodayDayKey maps Date weekdays accurately', () => {
  assert.equal(getTodayDayKey(new Date('2026-11-29T12:00:00')), 'sun');
  assert.equal(getTodayDayKey(new Date('2026-11-30T12:00:00')), 'mon');
  assert.equal(getTodayDayKey(new Date('2026-12-02T12:00:00')), 'wed');
});

