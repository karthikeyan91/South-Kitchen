export type AppTab = 'planner' | 'recipes' | 'groceries' | 'timers';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MealSlotKey = 'breakfast' | 'lunch' | 'dinner';

export type WeekKey = 'thisWeek' | 'nextWeek';

export type RegionName = 'Tamil Nadu' | 'Kerala' | 'Karnataka' | 'Andhra' | 'Pan-South';

export type SpiceLevel = 'Mild' | 'Medium' | 'Spiced';

export type DietaryTag =
  | 'vegetarian'
  | 'jain'
  | 'glutenFree'
  | 'dairyFree'
  | 'kidFriendly'
  | 'highProtein'
  | 'diabeticFriendly'
  | 'quickUnder30';

export type GroceryAisle =
  | 'Fresh Produce & Greens'
  | 'Dals, Rice & Grains'
  | 'Spices & Tempering'
  | 'Coconut, Dairy & Pantry'
  | 'Custom Family Items';

export type EditorialArtMotif =
  | 'curry-leaf'
  | 'clay-pot'
  | 'mortar-pestle'
  | 'lemon-rice'
  | 'spinach-dal'
  | 'batter-vessel';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  aisle: GroceryAisle;
  notes?: string;
  isPantryStaple?: boolean;
}

export interface RecipeStep {
  instruction: string;
  timerMinutes?: number;
  timerLabel?: string;
}

export interface Recipe {
  id: string;
  title: string;
  localName: string;
  region: RegionName;
  mealTypes: MealSlotKey[];
  prepMinutes: number;
  cookMinutes: number;
  baseServings: number;
  spiceLevel: SpiceLevel;
  summary: string;
  familyTip: string;
  prepAheadNote?: string;
  prepAheadHoursBefore?: number;
  dietaryTags: DietaryTag[];
  containsOnionGarlic: boolean;
  image?: string;
  artMotif?: EditorialArtMotif;
  ingredients: Ingredient[];
  steps: RecipeStep[];
}

export interface DietaryPreferences {
  activeTags: DietaryTag[];
  excludedIngredients: string[];
  familyServings: number;
  maxSpiceLevel: SpiceLevel;
}

export type DayMeals = Record<MealSlotKey, string | null>;

export type WeekPlan = Record<DayKey, DayMeals>;

export interface PlanTemplate {
  id: string;
  name: string;
  savedAt: string;
  plan: WeekPlan;
}

export interface CustomGroceryItem {
  id: string;
  name: string;
  quantityText: string;
  aisle: GroceryAisle;
}

export interface AggregatedGroceryItem {
  key: string;
  name: string;
  amount: number | null;
  unit: string;
  quantityDisplay: string;
  aisle: GroceryAisle;
  checked: boolean;
  isCustom: boolean;
  isPantryStaple: boolean;
  fromRecipes: string[];
  customId?: string;
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface PrepTimer {
  id: string;
  label: string;
  recipeTitle?: string;
  durationSeconds: number;
  remainingSeconds: number;
  status: TimerStatus;
  startedAtMs: number | null;
  endsAtMs: number | null;
}

export interface FamilySessionData {
  preferences: DietaryPreferences;
  plans: Record<WeekKey, WeekPlan>;
  templates: PlanTemplate[];
  checkedGroceries: Record<WeekKey, Record<string, boolean>>;
  customGroceries: Record<WeekKey, CustomGroceryItem[]>;
  hidePantryStaples: boolean;
  timers: PrepTimer[];
  updatedAt: string;
}

export interface StoredProfile {
  id: string;
  name: string;
  mode: 'guest' | 'profile';
  createdAt: string;
  data: FamilySessionData;
}
